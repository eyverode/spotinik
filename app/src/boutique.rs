//! Boutique : catalogue publié par la CI du dépôt SpotiRust-Plugins, fichiers vérifiés par SHA-256.

use crate::lang::l;
use std::collections::HashMap;
use std::io::Read;
use std::path::{Component, Path};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use serde::Deserialize;
use serde_json::{Value, json};
use oauth2::reqwest;
use sha2::{Digest, Sha256};

use crate::plugins;

const BASE: &str = "https://raw.githubusercontent.com/Codealuxz/SpotiRust-Plugins/dist";

// Pour essayer un catalogue compilé en local avant de le publier.
fn base() -> String {
    std::env::var("SPOTINIK_STORE_URL").unwrap_or_else(|_| BASE.to_string())
}
const CACHE_FOR: Duration = Duration::from_secs(600);
const INDEX_LIMIT: usize = 2 * 1024 * 1024;
const FILE_LIMIT: u64 = 16 * 1024 * 1024;
const PLUGIN_LIMIT: u64 = 48 * 1024 * 1024;
const PLUGIN_FILES: usize = 200;
pub const MARKER: &str = ".boutique";
const STAGING: &str = "plugins-staging";
// Versions posées à la main, mises de côté quand la Boutique prend leur place.
const BACKUP: &str = "plugins-backup";
/// Icônes, images et photos d'auteur gardées en mémoire, au plus ce total.
const ART_LIMIT: u64 = 1024 * 1024;
const ART_CACHE_LIMIT: usize = 24 * 1024 * 1024;
// Adresses fixes : ni l'interface ni le catalogue ne choisissent ce que le navigateur ouvre.
const GUIDE: &str = "https://github.com/Codealuxz/SpotiRust-Plugins/blob/main/docs/creer-un-plugin.md";
const GITHUB: &str = "https://github.com";
const AVATARS: &str = "https://avatars.githubusercontent.com";

#[derive(Deserialize)]
struct Index {
    format: u32,
    plugins: Vec<Value>,
}

#[derive(Deserialize)]
struct Listing {
    id: String,
    version: String,
    files: Vec<FileEntry>,
}

#[derive(Deserialize)]
struct FileEntry {
    path: String,
    sha256: String,
    size: u64,
}

static CACHE: Mutex<Option<(Instant, Vec<Value>)>> = Mutex::new(None);

type Art = (Vec<u8>, &'static str);
static ART: Mutex<Option<HashMap<String, Art>>> = Mutex::new(None);

fn hex_digest(bytes: &[u8]) -> String {
    Sha256::digest(bytes).iter().map(|byte| format!("{byte:02x}")).collect()
}

fn image_type(path: &str) -> Option<&'static str> {
    let extension = Path::new(path).extension()?.to_str()?;
    plugins::SERVED.iter().find(|(known, kind)| *known == extension && kind.starts_with("image/")).map(|(_, kind)| *kind)
}

fn valid_login(login: &str) -> bool {
    !login.is_empty() && login.len() <= 39 && login.bytes().all(|byte| byte.is_ascii_alphanumeric() || byte == b'-')
}

fn fetch(http: &reqwest::blocking::Client, address: &str, limit: u64) -> Result<Vec<u8>, String> {
    let response = http.get(address).send().map_err(|_| l("Can’t reach the Store", "No se puede conectar con la Tienda").to_string())?;
    if !response.status().is_success() {
        return Err(l(format!("Store: response {}", response.status().as_u16()), format!("Tienda: respuesta {}", response.status().as_u16())));
    }
    if response.content_length().is_some_and(|length| length > limit) {
        return Err(l("file too large", "archivo demasiado grande").into());
    }
    // Lu avec un plafond : un serveur qui n'annonce pas la taille ne peut pas remplir la mémoire.
    let mut bytes = Vec::new();
    response.take(limit + 1).read_to_end(&mut bytes).map_err(|_| l("download interrupted", "descarga interrumpida").to_string())?;
    if bytes.len() as u64 > limit {
        return Err(l("file too large", "archivo demasiado grande").into());
    }
    Ok(bytes)
}

fn catalog(http: &reqwest::blocking::Client, fresh: bool) -> Result<Vec<Value>, String> {
    if !fresh {
        if let Some((at, plugins)) = CACHE.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).as_ref() {
            if at.elapsed() < CACHE_FOR {
                return Ok(plugins.clone());
            }
        }
    }
    let bytes = fetch(http, &format!("{}/index.json", base()), INDEX_LIMIT as u64)?;
    let index: Index = serde_json::from_slice(&bytes).map_err(|_| l("unreadable catalogue", "catálogo ilegible").to_string())?;
    if index.format != 1 {
        return Err(l("the catalogue uses a newer format than this version of Spotinik", "el catálogo usa un formato más nuevo que esta versión de Spotinik").into());
    }
    *CACHE.lock().unwrap_or_else(|poisoned| poisoned.into_inner()) = Some((Instant::now(), index.plugins.clone()));
    Ok(index.plugins)
}

/// Catalogue complété de l'état local : installé, version installée, installé depuis la Boutique.
pub fn list(http: &reqwest::blocking::Client, fresh: bool) -> Value {
    let plugins = match catalog(http, fresh) {
        Ok(plugins) => plugins,
        Err(error) => return json!({ "error": error }),
    };
    let installed = plugins::list();
    let folder = plugins::folder();
    let local = |id: &str| installed.as_array().and_then(|list| list.iter().find(|entry| entry["id"] == id)).cloned();
    let items: Vec<Value> = plugins
        .into_iter()
        .filter_map(|mut item| {
            let id = item["id"].as_str()?.to_string();
            let mine = local(&id);
            item["installed"] = mine.as_ref().map_or(Value::Null, |entry| entry["version"].clone());
            item["fromStore"] = json!(folder.as_ref().is_some_and(|folder| folder.join(&id).join(MARKER).is_file()));
            for kind in ["icon", "image"] {
                item[kind] = art_file(&item, kind).map_or(Value::Null, |file| json!(format!("/store/{id}/{kind}?v={}", file.sha256.get(..12).unwrap_or_default())));
            }
            item["platforms"] = json!(plugins::platforms(&item["platforms"]));
            if !item["publisher"].as_str().is_some_and(valid_login) {
                item["publisher"] = Value::Null;
            }
            Some(item)
        })
        .collect();
    json!({ "plugins": items })
}

/// Fichier du catalogue annoncé comme icône ou image d'un plugin, si c'est bien une image du plugin.
fn art_file(item: &Value, kind: &str) -> Option<FileEntry> {
    let path = item[kind].as_str().filter(|path| safe_relative(path) && image_type(path).is_some())?;
    let file = item["files"].as_array()?.iter().find(|file| file["path"] == path)?;
    serde_json::from_value::<FileEntry>(file.clone()).ok().filter(|file| file.size <= ART_LIMIT)
}

/// Icône ou image d'un plugin (`<id>/icon`, `<id>/image`), ou photo de son auteur (`@/<compte>`). Tout passe par
/// l'app : la page n'a pas à joindre GitHub, et une image qui ne correspond pas au catalogue est refusée.
pub fn art(rest: &str) -> Option<Art> {
    static HTTP: OnceLock<Option<reqwest::blocking::Client>> = OnceLock::new();
    let http = HTTP.get_or_init(|| crate::api::new_http_client().ok()).as_ref()?;
    let (id, name) = rest.split_once('/')?;
    let plugins = catalog(http, false).ok()?;
    if id == "@" {
        if !valid_login(name) || !plugins.iter().any(|item| item["publisher"] == name) {
            return None;
        }
        return cached_art(&format!("@{name}"), || {
            let bytes = fetch(http, &format!("{AVATARS}/{name}?s=64"), ART_LIMIT).ok()?;
            let kind = if bytes.starts_with(b"\x89PNG") { "image/png" } else if bytes.starts_with(&[0xff, 0xd8]) { "image/jpeg" } else { return None };
            Some((bytes, kind))
        });
    }
    if !["icon", "image"].contains(&name) {
        return None;
    }
    let item = plugins.iter().find(|item| item["id"] == id)?;
    let file = art_file(item, name)?;
    cached_art(&file.sha256, || {
        let bytes = fetch(http, &format!("{}/{id}/{}", base(), file.path), ART_LIMIT).ok()?;
        (hex_digest(&bytes) == file.sha256.to_ascii_lowercase()).then_some(())?;
        Some((bytes, image_type(&file.path)?))
    })
}

fn cached_art(key: &str, load: impl FnOnce() -> Option<Art>) -> Option<Art> {
    let lock = || ART.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
    if let Some(found) = lock().as_ref().and_then(|kept| kept.get(key)) {
        return Some(found.clone());
    }
    let loaded = load()?;
    let mut guard = lock();
    let kept = guard.get_or_insert_default();
    if kept.values().map(|(bytes, _)| bytes.len()).sum::<usize>() + loaded.0.len() > ART_CACHE_LIMIT {
        kept.clear();
    }
    kept.insert(key.to_string(), loaded.clone());
    Some(loaded)
}

pub fn open_guide() {
    open(GUIDE);
}

pub fn open_author(login: &str) {
    if valid_login(login) {
        open(&format!("{GITHUB}/{login}"));
    }
}

fn open(address: &str) {
    if let Err(error) = crate::paths::open_in_browser(address) {
        eprintln!("[boutique] page non ouverte : {error}");
    }
}

fn safe_relative(path: &str) -> bool {
    let relative = Path::new(path);
    let served = relative
        .extension()
        .and_then(|extension| extension.to_str())
        .is_some_and(|extension| extension == "wasm" || plugins::SERVED.iter().any(|(known, _)| *known == extension));
    served && !path.is_empty() && relative.components().all(|component| matches!(component, Component::Normal(_)))
}

pub fn install(http: &reqwest::blocking::Client, id: &str) -> Result<String, String> {
    if !plugins::valid_id(id) {
        return Err(l("invalid identifier", "identificador no válido").into());
    }
    let item = catalog(http, false)?
        .into_iter()
        .find(|item| item["id"] == id)
        .ok_or(l("plugin not in the catalogue", "el plugin no está en el catálogo"))?;
    if !plugins::platforms(&item["platforms"]).contains(&"desktop") {
        return Err(l("this plugin only works on the mobile version", "este plugin solo funciona en la versión móvil").into());
    }
    let listing: Listing = serde_json::from_value(item).map_err(|_| l("unreadable catalogue entry", "ficha del catálogo ilegible").to_string())?;
    if listing.id != id || listing.files.iter().all(|file| file.path != "plugin.json") {
        return Err(l("incomplete catalogue entry", "ficha del catálogo incompleta").into());
    }
    if listing.files.len() > PLUGIN_FILES {
        return Err(l("plugin too large", "plugin demasiado grande").into());
    }
    let folder = plugins::folder().ok_or(l("plugins folder not found", "no se encontró la carpeta de plugins"))?;
    let staging_root = folder.parent().ok_or(l("plugins folder not found", "no se encontró la carpeta de plugins"))?.join(STAGING);
    let staging = staging_root.join(id);
    let _ = std::fs::remove_dir_all(&staging);
    std::fs::create_dir_all(&staging).map_err(|error| error.to_string())?;
    let result = (|| {
        let mut total = 0;
        for file in &listing.files {
            if !safe_relative(&file.path) || file.size > FILE_LIMIT {
                return Err(l(format!("file refused: {}", file.path), format!("archivo rechazado: {}", file.path)));
            }
            let bytes = fetch(http, &format!("{}/{id}/{}", base(), file.path), FILE_LIMIT)?;
            total += bytes.len() as u64;
            if total > PLUGIN_LIMIT {
                return Err(l("plugin too large", "plugin demasiado grande").into());
            }
            if hex_digest(&bytes) != file.sha256.to_ascii_lowercase() {
                return Err(l(format!("{} doesn’t match the catalogue", file.path), format!("{} no coincide con el catálogo", file.path)));
            }
            let target = staging.join(&file.path);
            if let Some(parent) = target.parent() {
                std::fs::create_dir_all(parent).map_err(|error| error.to_string())?;
            }
            std::fs::write(&target, &bytes).map_err(|error| error.to_string())?;
        }
        // Un plugin ne peut pas se faire passer pour un autre : certains identifiants ouvrent des accès réservés.
        if plugins::declared_id(&staging)? != id {
            return Err(l("the plugin’s identifier doesn’t match the catalogue", "el identificador del plugin no coincide con el catálogo").into());
        }
        std::fs::write(staging.join(MARKER), &listing.version).map_err(|error| error.to_string())?;
        std::fs::create_dir_all(&folder).map_err(|error| error.to_string())?;
        let destination = folder.join(id);
        set_aside(&destination, id)?;
        std::fs::rename(&staging, &destination).map_err(|error| error.to_string())
    })();
    if result.is_err() {
        let _ = std::fs::remove_dir_all(&staging);
    }
    result.map(|()| listing.version)
}

/// Libère la place d'un plugin : une version de la Boutique est effacée, une version posée à la main est gardée ailleurs.
fn set_aside(destination: &Path, id: &str) -> Result<(), String> {
    if !destination.exists() {
        return Ok(());
    }
    if destination.join(MARKER).is_file() {
        return std::fs::remove_dir_all(destination).map_err(|error| error.to_string());
    }
    let backup = destination.parent().ok_or(l("plugins folder not found", "no se encontró la carpeta de plugins"))?.with_file_name(BACKUP);
    std::fs::create_dir_all(&backup).map_err(|error| error.to_string())?;
    let stamp = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis();
    std::fs::rename(destination, backup.join(format!("{id}-{stamp}"))).map_err(|error| error.to_string())
}

/// Désinstalle un plugin. Posé à la main, il est seulement mis de côté : personne d'autre n'en a peut-être de copie.
pub fn remove(id: &str) -> Result<(), String> {
    if !plugins::valid_id(id) {
        return Err(l("invalid identifier", "identificador no válido").into());
    }
    let folder = plugins::folder().ok_or(l("plugins folder not found", "no se encontró la carpeta de plugins"))?.join(id);
    if !folder.exists() {
        return Err(l("plugin not found", "plugin no encontrado").into());
    }
    set_aside(&folder, id)
}

#[cfg(test)]
mod tests {
    use super::{BACKUP, MARKER, art_file, safe_relative, set_aside, valid_login};
    use serde_json::json;

    #[test]
    fn art_must_be_an_image_listed_by_the_catalog() {
        let item = |icon: &str| json!({ "icon": icon, "files": [
            { "path": "icon.svg", "sha256": "ab", "size": 10 },
            { "path": "plugin.js", "sha256": "cd", "size": 10 },
            { "path": "gros.png", "sha256": "ef", "size": 9_000_000 },
        ] });
        assert!(art_file(&item("icon.svg"), "icon").is_some());
        for refused in ["plugin.js", "gros.png", "absent.svg", "../icon.svg", "https://exemple.fr/a.png"] {
            assert!(art_file(&item(refused), "icon").is_none(), "{refused}");
        }
        assert!(art_file(&json!({ "files": [] }), "icon").is_none());
    }

    #[test]
    fn github_logins_are_strict() {
        assert!(valid_login("Codealuxz"));
        for refused in ["", "a/b", "a?b", "..", "a b", "é"] {
            assert!(!valid_login(refused), "{refused}");
        }
    }

    #[test]
    fn a_plugin_placed_by_hand_is_kept() {
        let root = std::env::temp_dir().join(format!("spotirust-boutique-test-{}", std::process::id()));
        let mine = root.join("plugins/mien");
        let store = root.join("plugins/boutique");
        std::fs::create_dir_all(&mine).unwrap();
        std::fs::create_dir_all(&store).unwrap();
        std::fs::write(mine.join("plugin.js"), "à moi").unwrap();
        std::fs::write(store.join(MARKER), "1.0.0").unwrap();
        set_aside(&mine, "mien").unwrap();
        set_aside(&store, "boutique").unwrap();
        assert!(!mine.exists() && !store.exists());
        let kept: Vec<_> = std::fs::read_dir(root.join(BACKUP)).unwrap().flatten().collect();
        assert_eq!(kept.len(), 1);
        assert_eq!(std::fs::read_to_string(kept[0].path().join("plugin.js")).unwrap(), "à moi");
        let _ = std::fs::remove_dir_all(root);
    }

    #[test]
    fn only_plain_paths_of_known_types_are_accepted() {
        assert!(safe_relative("plugin.json"));
        assert!(safe_relative("effect.wasm"));
        assert!(safe_relative("img/cover.png"));
        assert!(!safe_relative("../plugin.json"));
        assert!(!safe_relative("/etc/passwd.json"));
        assert!(!safe_relative("run.sh"));
        assert!(!safe_relative(""));
    }
}

#[cfg(test)]
mod live {
    // Contre un catalogue servi en local : SPOTINIK_STORE_URL=http://127.0.0.1:8765 cargo test boutique_live -- --ignored
    // N'installe rien : lit seulement les images et la photo de l'auteur.
    #[test]
    #[ignore = "a besoin d'un catalogue servi"]
    fn art_live() {
        for (address, kind) in [("focus/icon", "image/svg+xml"), ("focus/image", "image/svg+xml")] {
            let (bytes, found) = super::art(address).unwrap();
            assert!(!bytes.is_empty() && found == kind, "{address} : {found}");
        }
        assert!(super::art("@/Codealuxz").is_some_and(|(_, kind)| kind.starts_with("image/")));
        for refused in ["focus/plugin.js", "absent/icon", "@/torvalds", "../focus/icon", "focus"] {
            assert!(super::art(refused).is_none(), "{refused}");
        }
    }

    #[test]
    #[ignore = "a besoin d'un catalogue servi"]
    fn boutique_live() {
        let http = crate::api::new_http_client().unwrap();
        let listed = super::list(&http, true);
        let count = listed["plugins"].as_array().map_or(0, Vec::len);
        println!("{count} plugins au catalogue");
        assert!(count > 0, "{listed}");
        for id in ["arrondis", "chorus"] {
            let version = super::install(&http, id).unwrap();
            println!("{id} {version} installé");
        }
        assert!(super::install(&http, "../evil").is_err());
        assert!(super::install(&http, "absent").is_err());
    }
}

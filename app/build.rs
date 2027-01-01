// Icône de l'exe Windows (Explorateur, barre des tâches) ; la ressource 1 sert aussi d'icône de fenêtre.
fn main() {
    println!("cargo:rerun-if-changed=assets/Spotinik.rc");
    println!("cargo:rerun-if-changed=assets/Spotinik.ico");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        embed_resource::compile("assets/Spotinik.rc", embed_resource::NONE)
            .manifest_optional()
            .unwrap();
    }
}

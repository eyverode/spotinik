//! Interface language, told by the page when it starts. English until it says otherwise.

use std::sync::atomic::{AtomicBool, Ordering};

static SPANISH: AtomicBool = AtomicBool::new(false);

pub fn set(code: &str) {
    SPANISH.store(code == "es", Ordering::Relaxed);
}

pub fn l<T>(en: T, es: T) -> T {
    if SPANISH.load(Ordering::Relaxed) { es } else { en }
}

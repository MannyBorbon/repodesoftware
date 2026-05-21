# Rust

## 📌 Reglas para IA / AI Rules
- **Nunca uses `unwrap()` en código de producción** — usa `?`, `match`, o manejo explícito
- El borrow checker es tu aliado — si no compila, hay un bug de memoria potencial
- Usa `Result<T, E>` para errores recuperables y `panic!` solo para bugs irrecuperables
- Prefiere `&str` sobre `String` en parámetros de función cuando no necesitas ownership

---

## 📖 Ownership, Borrowing y Lifetimes

```rust
// El sistema de ownership previene bugs de memoria EN TIEMPO DE COMPILACIÓN

// Ownership — cada valor tiene un único owner
let s1 = String::from("hello");
let s2 = s1; // s1 se "mueve" a s2
// println!("{}", s1); // ERROR: s1 ya no es válido

// Borrowing — préstamo inmutable
fn calculate_length(s: &String) -> usize {
    s.len() // solo lee, no toma ownership
}
let len = calculate_length(&s2); // s2 sigue siendo válido

// Mutable borrowing — solo uno a la vez
fn add_suffix(s: &mut String) {
    s.push_str("_modified");
}
let mut s3 = String::from("hello");
add_suffix(&mut s3);
```

---

## 📖 Result y Error Handling

```rust
use std::fs;
use std::io;
use thiserror::Error;

// ✅ Errores de dominio con thiserror
#[derive(Debug, Error)]
pub enum AppError {
    #[error("User {0} not found")]
    UserNotFound(String),
    
    #[error("Database error: {0}")]
    Database(#[from] sqlx::Error),
    
    #[error("IO error: {0}")]
    Io(#[from] io::Error),
    
    #[error("Validation failed: {0}")]
    Validation(String),
}

type Result<T> = std::result::Result<T, AppError>;

// ✅ El operador ? propaga errores automáticamente
async fn get_user_config(user_id: &str) -> Result<UserConfig> {
    let user = db.find_user(user_id).await?;  // propaga AppError::Database
    
    if !user.is_active {
        return Err(AppError::UserNotFound(user_id.to_string()));
    }
    
    let config_path = format!("config/{}.toml", user_id);
    let content = fs::read_to_string(&config_path)?; // propaga AppError::Io
    
    toml::from_str(&content).map_err(|e| AppError::Validation(e.to_string()))
}

// ✅ Manejo explícito con match
match get_user_config("user123").await {
    Ok(config) => println!("Config loaded: {:?}", config),
    Err(AppError::UserNotFound(id)) => eprintln!("User {} not found", id),
    Err(AppError::Io(e)) => eprintln!("IO error: {}", e),
    Err(e) => eprintln!("Unexpected error: {}", e),
}
```

---

## 📖 Structs, Enums y Pattern Matching

```rust
// ✅ Enums para estados y variantes con datos
#[derive(Debug, Clone, PartialEq)]
pub enum OrderStatus {
    Pending,
    Processing { started_at: DateTime<Utc> },
    Completed { total: f64, completed_at: DateTime<Utc> },
    Failed { reason: String },
}

// ✅ Pattern matching exhaustivo
fn describe_order(status: &OrderStatus) -> String {
    match status {
        OrderStatus::Pending => "Order is pending".to_string(),
        OrderStatus::Processing { started_at } => {
            format!("Processing since {}", started_at)
        }
        OrderStatus::Completed { total, completed_at } => {
            format!("Completed on {} for ${:.2}", completed_at, total)
        }
        OrderStatus::Failed { reason } => {
            format!("Failed: {}", reason)
        }
    }
}

// ✅ Struct con builder pattern para construcción compleja
#[derive(Debug)]
pub struct Config {
    host: String,
    port: u16,
    max_connections: u32,
    timeout_secs: u64,
}

impl Config {
    pub fn builder() -> ConfigBuilder {
        ConfigBuilder::default()
    }
}
```

---

## 📖 Iterators y Closures

```rust
let users: Vec<User> = get_all_users();

// ✅ Iterators son lazy y eficientes
let admin_emails: Vec<String> = users.iter()
    .filter(|u| u.role == "admin" && u.is_active)
    .map(|u| u.email.clone())
    .collect();

// Sumar con fold/sum
let total: f64 = orders.iter()
    .filter(|o| o.status == OrderStatus::Completed)
    .map(|o| o.total)
    .sum();

// ✅ into_iter() consume el vector (ownership)
let processed: Vec<_> = items.into_iter()
    .map(|item| process(item))
    .filter_map(|r| r.ok()) // descarta errores silenciosamente
    .collect();

// ✅ for loops idiomáticos
for (index, user) in users.iter().enumerate() {
    println!("{}: {}", index + 1, user.name);
}
```

---

## ❌ Anti-Patrones Rust

- 🔴 **`unwrap()` o `expect()` en código de producción** — panic en runtime
- 🔴 **`clone()` excesivo** para evitar el borrow checker — rediseñar la estructura de datos
- 🟠 **`unsafe` sin comentario justificando por qué es seguro**
- 🟠 **Mutex sin verificar deadlock potencial**
- 🟡 **`String` en parámetros cuando `&str` es suficiente** — overhead innecesario

---

## 📚 Referencias / References
- [The Rust Book (oficial, gratis)](https://doc.rust-lang.org/book/)
- [Rust by Example (oficial, gratis)](https://doc.rust-lang.org/rust-by-example/)
- [Rustlings — ejercicios prácticos](https://github.com/rust-lang/rustlings)
- [Zero To Production in Rust — Luca Palmieri](https://www.zero2prod.com/)

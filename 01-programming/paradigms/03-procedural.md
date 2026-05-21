# Procedural Programming / Programación Procedural

## 📌 Reglas para IA / AI Rules
- Para scripts y automatización, el estilo procedural es completamente válido y preferible
- Mantén las funciones cortas con responsabilidad única, incluso en código procedural
- Evita variables globales mutables — pasa el estado como parámetros

---

## 📖 Concepto / Concept

La programación procedural organiza el código como secuencias de instrucciones agrupadas en procedimientos/funciones. Es el paradigma más simple y directo.

**Ideal para**:
- Scripts de automatización y DevOps
- Procesamiento por pasos (pipelines de datos)
- Configuración y setup
- Código que tiene flujo lineal claro

---

## 📖 Estructura de un programa procedural bien escrito

```python
#!/usr/bin/env python3
"""
Script de migración de base de datos.
Uso: python migrate_db.py --env production
"""

import argparse
import logging
import sys
from pathlib import Path


def setup_logging(level: str = "INFO") -> None:
    logging.basicConfig(
        level=getattr(logging, level),
        format="%(asctime)s %(levelname)s %(message)s"
    )


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Database migration tool")
    parser.add_argument("--env", required=True, choices=["dev", "staging", "production"])
    parser.add_argument("--dry-run", action="store_true", default=False)
    return parser.parse_args()


def load_config(env: str) -> dict:
    config_path = Path(f"config/{env}.json")
    if not config_path.exists():
        raise FileNotFoundError(f"Config file not found: {config_path}")
    
    import json
    with config_path.open() as f:
        return json.load(f)


def connect_database(config: dict):
    import psycopg2
    return psycopg2.connect(
        host=config["db_host"],
        port=config["db_port"],
        database=config["db_name"],
        user=config["db_user"],
        password=config["db_password"]
    )


def run_migrations(conn, migrations_dir: Path, dry_run: bool) -> int:
    migration_files = sorted(migrations_dir.glob("*.sql"))
    if not migration_files:
        logging.warning("No migration files found")
        return 0
    
    executed = 0
    for migration_file in migration_files:
        sql = migration_file.read_text()
        if dry_run:
            logging.info(f"[DRY RUN] Would execute: {migration_file.name}")
        else:
            with conn.cursor() as cursor:
                cursor.execute(sql)
            conn.commit()
            logging.info(f"Executed: {migration_file.name}")
        executed += 1
    
    return executed


def main() -> int:
    args = parse_args()
    setup_logging()
    
    try:
        config = load_config(args.env)
        conn = connect_database(config)
        
        migrations_dir = Path("migrations")
        executed = run_migrations(conn, migrations_dir, args.dry_run)
        
        logging.info(f"Migration complete. {executed} files processed.")
        return 0
        
    except FileNotFoundError as e:
        logging.error(f"Configuration error: {e}")
        return 1
    except Exception as e:
        logging.error(f"Migration failed: {e}")
        return 2
    finally:
        if 'conn' in dir() and conn:
            conn.close()


if __name__ == "__main__":
    sys.exit(main())
```

---

## 📖 Comparación de paradigmas para el mismo problema

```typescript
// Procedural — claro para flujos lineales simples
function processOrderProcedural(orderData: OrderData): ProcessedOrder {
  const validated = validateOrderData(orderData);
  const priceWithTax = calculatePrice(validated.items, TAX_RATE);
  const formattedOrder = formatOrderForStorage(validated, priceWithTax);
  return formattedOrder;
}

// OOP — mejor cuando el estado persiste y evoluciona
class OrderProcessor {
  process(orderData: OrderData): ProcessedOrder {
    this.validate(orderData);
    this.calculatePrices();
    return this.buildOrder();
  }
}

// Funcional — mejor para transformaciones de datos complejas
const processOrder = pipe(
  validateOrderData,
  calculateOrderPrices(TAX_RATE),
  formatForStorage
);
```

---

## ❌ Anti-Patrones Procedurales

- 🔴 **Variables globales mutables** — fuente de bugs difíciles de rastrear
- 🔴 **Funciones de 100+ líneas** — dividir en sub-funciones con nombres descriptivos
- 🟠 **`goto` o equivalentes** — flujo de control inmanejable
- 🟠 **Números mágicos** — usar constantes nombradas
- 🟡 **Código sin funciones** — todo en un bloque secuencial es imposible de testear

---

## 📚 Referencias / References
- [The C Programming Language — Kernighan & Ritchie](https://www.amazon.com/Programming-Language-2nd-Brian-Kernighan/dp/0131103628)
- [Shell Scripting Best Practices](https://google.github.io/styleguide/shellguide.html)

# MongoDB — Schema Design & Patterns

## 📌 Reglas para IA / AI Rules
- **Diseña el schema según los patrones de acceso**, no según las relaciones del dominio
- **Embed vs. Reference**: embed cuando lees juntos, referencia cuando accedes por separado
- **Evita documentos que crecen indefinidamente** — un array ilimitado es una bomba de tiempo
- **Los índices en MongoDB son caros en escritura** — crea solo los necesarios

---

## 📖 Modelo de Datos — Embed vs. Reference

```javascript
// REGLA DE DECISIÓN:
// Embed:     datos que siempre se leen juntos + tamaño predecible + no se comparten
// Reference: datos grandes + acceso independiente + compartidos entre documentos

// ✅ EMBED: dirección de usuario (siempre se lee con el usuario, no crece ilimitado)
{
  _id: ObjectId("..."),
  name: "Alice Smith",
  email: "alice@example.com",
  addresses: [                           // ← embebido (máximo 3-5 direcciones)
    {
      type: "home",
      street: "123 Main St",
      city: "Springfield",
      isDefault: true
    }
  ]
}

// ✅ REFERENCE: órdenes del usuario (crecen ilimitadamente, se acceden por separado)
// orders collection: { _id, user_id, total, status, items: [...] }
// users collection: { _id, name, email }
// Al mostrar las órdenes del usuario: query orders WHERE user_id = user._id

// ❌ ANTI-PATRÓN — array que crece indefinidamente
{
  _id: ObjectId("..."),
  user_id: ObjectId("user123"),
  messages: [                            // ← PELIGROSO: puede tener millones
    { text: "...", timestamp: ... },
    { text: "...", timestamp: ... },
    // ... después de 6 meses: 100k mensajes, documento de 16MB
  ]
}

// ✅ CORRECCIÓN — collection separada con referencia
// messages collection: { _id, conversation_id, user_id, text, created_at }
// Index: { conversation_id: 1, created_at: -1 }
```

---

## 📖 Schema Design Patterns

### Bucket Pattern (para time-series / IoT)
```javascript
// En lugar de un documento por medición (millones de docs pequeños):
// ❌ Ineficiente
{ device_id: "sensor1", temperature: 23.5, timestamp: ISODate("2024-01-01T00:00:01") }
{ device_id: "sensor1", temperature: 23.6, timestamp: ISODate("2024-01-01T00:00:02") }
// ... 86,400 documentos por día por sensor

// ✅ Bucket por hora (86,400 → 24 documentos por día por sensor)
{
  device_id: "sensor1",
  hour: ISODate("2024-01-01T00:00:00"),
  count: 3600,
  sum: 84600,
  min: 22.1,
  max: 25.3,
  measurements: [
    { ts: 0, value: 23.5 },   // ts = segundos desde el inicio del bucket
    { ts: 1, value: 23.6 },
    // ... hasta 3600 mediciones por bucket
  ]
}
```

### Computed Pattern (para reads pesadas)
```javascript
// Pre-calcular y guardar estadísticas para evitar aggregations costosas

// ❌ Calcular en cada request
db.orders.aggregate([
  { $match: { user_id: userId } },
  { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }
]);

// ✅ Pre-calcular en user_stats (actualizar con cada orden nueva)
{
  user_id: ObjectId("..."),
  stats: {
    total_orders: 47,
    total_spent: 2340.50,
    avg_order_value: 49.80,
    last_order_date: ISODate("2024-01-15"),
    favorite_category: "electronics"
  }
}

// Actualizar con cada nueva orden
await db.user_stats.updateOne(
  { user_id: userId },
  {
    $inc: { "stats.total_orders": 1, "stats.total_spent": order.total },
    $set: { "stats.last_order_date": new Date() }
  },
  { upsert: true }
);
```

---

## 📖 Aggregation Pipeline

```javascript
// Pipeline para reportes complejos

// Ventas por categoría en los últimos 30 días
db.orders.aggregate([
  // Stage 1: Filtrar por fecha
  {
    $match: {
      status: "completed",
      created_at: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }
  },
  
  // Stage 2: Expandir el array de items
  { $unwind: "$items" },
  
  // Stage 3: JOIN con products collection
  {
    $lookup: {
      from: "products",
      localField: "items.product_id",
      foreignField: "_id",
      as: "product"
    }
  },
  { $unwind: "$product" },
  
  // Stage 4: Agrupar por categoría
  {
    $group: {
      _id: "$product.category",
      total_revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
      total_units: { $sum: "$items.qty" },
      order_count: { $addToSet: "$_id" }  // órdenes únicas
    }
  },
  
  // Stage 5: Calcular campos derivados
  {
    $project: {
      category: "$_id",
      total_revenue: 1,
      total_units: 1,
      unique_orders: { $size: "$order_count" },
      avg_per_order: { $divide: ["$total_revenue", { $size: "$order_count" }] }
    }
  },
  
  // Stage 6: Ordenar
  { $sort: { total_revenue: -1 } },
  
  // Stage 7: Top 10
  { $limit: 10 }
]);
```

---

## 📖 Índices en MongoDB

```javascript
// Índices básicos
db.orders.createIndex({ user_id: 1 });                    // Ascendente
db.orders.createIndex({ created_at: -1 });                // Descendente

// Índice compuesto — orden importa
db.orders.createIndex({ user_id: 1, status: 1, created_at: -1 });
// Sirve para queries con: { user_id }
//                         { user_id, status }
//                         { user_id, status, created_at } → con sort

// Índice único
db.users.createIndex({ email: 1 }, { unique: true });

// Índice parcial (solo indexa documentos que cumplen la condición)
db.orders.createIndex(
  { created_at: 1 },
  { partialFilterExpression: { status: "pending" } }
);
// Solo indexa las órdenes pending → mucho más pequeño

// Índice TTL (auto-eliminar documentos después de X segundos)
db.sessions.createIndex(
  { created_at: 1 },
  { expireAfterSeconds: 86400 }  // 24 horas
);

// Índice de texto
db.articles.createIndex({ title: "text", content: "text" });
// Query: db.articles.find({ $text: { $search: "machine learning" } })

// Índice en subdocumentos
db.users.createIndex({ "address.city": 1 });
db.users.createIndex({ "address.location": "2dsphere" }); // geoespacial

// Analizar uso de índices
db.orders.explain("executionStats").find({ user_id: "..." });
// Buscar "IXSCAN" (bueno) vs "COLLSCAN" (malo = sin índice)
```

---

## 📖 Transacciones Multi-Documento

```typescript
// MongoDB soporta transacciones ACID desde v4.0 (con replica set)
import { MongoClient } from 'mongodb';

const client = new MongoClient(MONGODB_URI);

async function transferBetweenAccounts(
  fromId: string,
  toId: string,
  amount: number
): Promise<void> {
  const session = client.startSession();
  
  try {
    await session.withTransaction(async () => {
      const accounts = client.db().collection('accounts');
      
      const from = await accounts.findOne({ _id: fromId }, { session });
      if (!from || from.balance < amount) {
        throw new Error('Insufficient funds');
      }
      
      await accounts.updateOne(
        { _id: fromId },
        { $inc: { balance: -amount } },
        { session }
      );
      
      await accounts.updateOne(
        { _id: toId },
        { $inc: { balance: amount } },
        { session }
      );
      
      await client.db().collection('transactions').insertOne({
        from: fromId, to: toId, amount,
        createdAt: new Date()
      }, { session });
    });
  } finally {
    await session.endSession();
  }
}
```

---

## 📚 Referencias / References
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [MongoDB Schema Design Patterns](https://www.mongodb.com/blog/post/building-with-patterns-a-summary)
- [Mongoose (Node.js ODM)](https://mongoosejs.com/)
- [MongoDB University — Free Courses](https://learn.mongodb.com/)

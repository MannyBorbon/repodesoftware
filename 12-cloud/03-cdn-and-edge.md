# CDN & Edge Computing / CDN y Computación en el Borde

## 📌 Reglas para IA / AI Rules
- **Cachear en el CDN reduce latencia Y costo** — cada request a tu origen cuesta dinero y tiempo
- **Cache-Control headers definen el comportamiento** — sin ellos, el CDN no sabe qué cachear
- **Invalida por tags/keys, no por URL** — la purga masiva interrumpe el servicio
- **Los assets con hash en el nombre se cachean indefinidamente** — `main.a1b2c3.js` nunca cambia

---

## 📖 HTTP Cache Headers

```typescript
// Estrategia por tipo de contenido

// Assets estáticos con hash en el nombre (build outputs: JS, CSS, imágenes optimizadas)
// El hash garantiza que si cambia el contenido, cambia la URL → cache busting automático
res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
// max-age=31536000 = 1 año | immutable = el browser nunca revalida

// Imágenes sin hash (avatar de usuario, logo que puede cambiar)
res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
// max-age=1 día | stale-while-revalidate=7 días: sirve stale mientras actualiza en background

// HTML (siempre debe ser fresco para SPA routing)
res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
// Siempre revalida, pero sirve del caché si el servidor dice 304 Not Modified

// API responses (datos que cambian frecuentemente)
res.setHeader('Cache-Control', 'private, max-age=0, no-store');
// private = solo browser, no CDN | no-store = no cachear en ningún lado

// API responses que pueden cachearse (listados públicos, precios)
res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
res.setHeader('Vary', 'Accept-Encoding, Accept-Language'); // claves de variación del caché

// ETag para revalidación eficiente
const etag = `"${contentHash}"`;
res.setHeader('ETag', etag);
if (req.headers['if-none-match'] === etag) {
  res.status(304).end(); // Not Modified → browser usa su caché
  return;
}
```

---

## 📖 CloudFront — Configuración

```hcl
# terraform/cloudfront.tf
resource "aws_cloudfront_distribution" "main" {
  enabled             = true
  default_root_object = "index.html"
  aliases             = ["myapp.com", "www.myapp.com"]

  # Origen: S3 para assets estáticos
  origin {
    domain_name = aws_s3_bucket.frontend.bucket_regional_domain_name
    origin_id   = "S3-frontend"

    s3_origin_config {
      origin_access_identity = aws_cloudfront_origin_access_identity.main.cloudfront_access_identity_path
    }
  }

  # Origen: API Gateway / ALB
  origin {
    domain_name = var.api_domain
    origin_id   = "API"
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  # Comportamiento default: assets estáticos desde S3
  default_cache_behavior {
    target_origin_id       = "S3-frontend"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]

    forwarded_values {
      query_string = false
      cookies { forward = "none" }
    }

    min_ttl     = 0
    default_ttl = 86400    # 1 día por defecto
    max_ttl     = 31536000 # 1 año máximo
    
    # Comprimir automáticamente (gzip/brotli)
    compress = true
  }

  # Comportamiento para /api/* → ALB
  ordered_cache_behavior {
    path_pattern           = "/api/*"
    target_origin_id       = "API"
    viewer_protocol_policy = "https-only"
    allowed_methods        = ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]
    cached_methods         = ["GET", "HEAD"]

    forwarded_values {
      query_string = true
      headers      = ["Authorization", "Accept", "Content-Type"]
      cookies { forward = "all" }
    }

    min_ttl     = 0
    default_ttl = 0  # No cachear APIs por defecto
    max_ttl     = 60 # Máximo 60s si el origin lo indica
  }

  # SPA: redirigir 404/403 de S3 a index.html
  custom_error_response {
    error_code            = 404
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 10
  }

  restrictions {
    geo_restriction { restriction_type = "none" }
  }

  viewer_certificate {
    acm_certificate_arn      = var.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  # WAF para protección DDoS y rate limiting
  web_acl_id = aws_wafv2_web_acl.main.arn
}
```

---

## 📖 Cache Invalidation Strategy

```typescript
// ❌ Purgar por URL individual → frágil, costoso, no escala
await cloudfront.createInvalidation({
  DistributionId: DISTRIBUTION_ID,
  InvalidationBatch: {
    Paths: { Quantity: 1, Items: ['/products/123'] }
  }
});

// ✅ Cache tags / surrogate keys para invalidación por grupos
// (CloudFront con Lambda@Edge o Cloudflare Cache Tags)

// En el servidor, agregar tags al response
res.setHeader('Cache-Tag', `product:${productId} category:${categoryId} tenant:${tenantId}`);
// o en CloudFront: Surrogate-Key header

// Invalidar todo relacionado con un producto
await invalidateByTag(`product:${productId}`);
// Invalida la página del producto, listados que lo incluyen, etc.

// Estrategia más simple y robusta: hash en el nombre
// Al hacer deploy: webpack genera main.abc123.js
// El hash cambia si el contenido cambia → URL nueva → cache miss automático
// La URL vieja (con hash viejo) sigue siendo válida hasta que expire

// Para APIs: usar ETags + If-None-Match
// El CDN revalida con el origen; si el ETag no cambió → 304 → sirve del caché
// Si cambió → nuevo contenido → actualiza caché
```

---

## 📖 Performance Checklist para CDN

```
Preparación del origen:
  ✅ Compression habilitada (gzip para texto, brotli si el CDN lo soporta)
  ✅ HTTP/2 habilitado en el ALB/origen
  ✅ Keep-alive habilitado entre CDN y origen
  ✅ Cache-Control headers en todos los recursos

Assets del frontend:
  ✅ CSS y JS con hash en el nombre → max-age=1 año
  ✅ Imágenes en WebP/AVIF con fallback
  ✅ Imágenes con dimensiones definidas (width + height)
  ✅ Font files con max-age largo y font-display: swap

APIs:
  ✅ Content-Type correcto (application/json)
  ✅ Vary: Accept-Encoding en respuestas comprimibles
  ✅ ETags o Last-Modified para revalidación eficiente
  ✅ No enviar datos privados con Cache-Control: public

Monitoreo:
  ✅ Cache hit rate > 80% para assets estáticos
  ✅ Alertas si el cache hit rate cae inesperadamente
  ✅ Real User Monitoring (RUM) para medir TTFB real por región
```

---

## 📚 Referencias / References
- [MDN: HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching)
- [CloudFront Developer Guide](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/)
- [Cloudflare Cache Rules](https://developers.cloudflare.com/cache/)
- [web.dev: HTTP Cache](https://web.dev/http-cache/)

<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <!-- Parámetros dinámicos controlados desde catalog.html -->
  <xsl:param name="categoria" select="'todas'"/>
  <xsl:param name="soloStock" select="'no'"/>
  <xsl:param name="orden" select="'defecto'"/>
  <xsl:param name="vista" select="'tarjetas'"/>

  <xsl:template match="/catalogo">
    <xsl:variable name="moneda" select="@moneda"/>
    <xsl:variable name="productosFiltrados" select="producto[($categoria = 'todas' or @categoria = $categoria) and ($soloStock = 'no' or number(stock) &gt; 0)]"/>

    <div class="xslt-summary" role="status" aria-live="polite">
      <div class="xslt-summary__meta">
        <span class="badge badge--accent">XSLT 1.0 activo</span>
        <p>
          Mostrando <strong><xsl:value-of select="count($productosFiltrados)"/></strong> de
          <strong><xsl:value-of select="count(producto)"/></strong> productos de
          <strong><xsl:value-of select="@tienda"/></strong>
          <span class="text-muted"> (actualizado <xsl:value-of select="@actualizado"/>)</span>
        </p>
      </div>
    </div>

    <xsl:choose>
      <xsl:when test="count($productosFiltrados) = 0">
        <div class="empty-state" role="region" aria-label="Sin resultados">
          <h3>No se encontraron productos</h3>
          <p>Prueba seleccionando otra categoría o desactivando el filtro de disponibilidad en stock.</p>
        </div>
      </xsl:when>

      <xsl:when test="$vista = 'tabla'">
        <div class="table-responsive" tabindex="0" role="region" aria-label="Tabla comparativa del catálogo XML">
          <table class="data-table">
            <caption>Catálogo técnico de hardware generado dinámicamente desde datos.xml (<xsl:value-of select="$moneda"/>)</caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Producto</th>
                <th scope="col">Categoría</th>
                <th scope="col">Marca / Modelo</th>
                <th scope="col">Especificación clave</th>
                <th scope="col">Garantía</th>
                <th scope="col">Stock</th>
                <th scope="col">Precio (<xsl:value-of select="$moneda"/>)</th>
              </tr>
            </thead>
            <tbody>
              <xsl:choose>
                <xsl:when test="$orden = 'precio-asc'">
                  <xsl:apply-templates select="$productosFiltrados" mode="fila">
                    <xsl:sort select="number(precio)" data-type="number" order="ascending"/>
                  </xsl:apply-templates>
                </xsl:when>
                <xsl:when test="$orden = 'precio-desc'">
                  <xsl:apply-templates select="$productosFiltrados" mode="fila">
                    <xsl:sort select="number(precio)" data-type="number" order="descending"/>
                  </xsl:apply-templates>
                </xsl:when>
                <xsl:when test="$orden = 'nombre'">
                  <xsl:apply-templates select="$productosFiltrados" mode="fila">
                    <xsl:sort select="nombre" data-type="text" order="ascending"/>
                  </xsl:apply-templates>
                </xsl:when>
                <xsl:otherwise>
                  <xsl:apply-templates select="$productosFiltrados" mode="fila"/>
                </xsl:otherwise>
              </xsl:choose>
            </tbody>
          </table>
        </div>
      </xsl:when>

      <xsl:otherwise>
        <div class="catalog-grid">
          <xsl:choose>
            <xsl:when test="$orden = 'precio-asc'">
              <xsl:apply-templates select="$productosFiltrados" mode="tarjeta">
                <xsl:sort select="number(precio)" data-type="number" order="ascending"/>
              </xsl:apply-templates>
            </xsl:when>
            <xsl:when test="$orden = 'precio-desc'">
              <xsl:apply-templates select="$productosFiltrados" mode="tarjeta">
                <xsl:sort select="number(precio)" data-type="number" order="descending"/>
              </xsl:apply-templates>
            </xsl:when>
            <xsl:when test="$orden = 'nombre'">
              <xsl:apply-templates select="$productosFiltrados" mode="tarjeta">
                <xsl:sort select="nombre" data-type="text" order="ascending"/>
              </xsl:apply-templates>
            </xsl:when>
            <xsl:otherwise>
              <xsl:apply-templates select="$productosFiltrados" mode="tarjeta"/>
            </xsl:otherwise>
          </xsl:choose>
        </div>
      </xsl:otherwise>
    </xsl:choose>
  </xsl:template>

  <!-- Plantilla de tarjeta de producto -->
  <xsl:template match="producto" mode="tarjeta">
    <article class="product-card" data-category="{@categoria}">
      <div class="product-card__media">
        <img src="{imagen}" alt="{nombre} - {marca}" loading="lazy" width="320" height="200"/>
        <div class="product-card__badges">
          <span class="badge badge--category"><xsl:value-of select="@categoria"/></span>
          <xsl:if test="@destacado = 'si'">
            <span class="badge badge--featured">Destacado</span>
          </xsl:if>
        </div>
      </div>

      <div class="product-card__body">
        <div class="product-card__header">
          <span class="product-card__sku"><xsl:value-of select="@id"/> · <xsl:value-of select="marca"/></span>
          <h3 class="product-card__title"><xsl:value-of select="nombre"/></h3>
        </div>

        <p class="product-card__desc"><xsl:value-of select="descripcion"/></p>

        <ul class="spec-list" aria-label="Especificaciones técnicas">
          <xsl:for-each select="especificaciones/spec">
            <li>
              <span class="spec-list__key"><xsl:value-of select="@nombre"/>:</span>
              <span class="spec-list__val"><xsl:value-of select="."/></span>
            </li>
          </xsl:for-each>
        </ul>
      </div>

      <footer class="product-card__footer">
        <div class="product-card__pricing">
          <span class="product-card__price">$<xsl:value-of select="format-number(number(precio), '#,##0.00')"/></span>
          <span class="product-card__warranty">Garantía: <xsl:value-of select="garantia"/></span>
        </div>

        <div class="product-card__stock-action">
          <xsl:choose>
            <xsl:when test="number(stock) &gt; 10">
              <span class="stock-pill stock-pill--ok">En stock (<xsl:value-of select="stock"/>)</span>
            </xsl:when>
            <xsl:when test="number(stock) &gt; 0">
              <span class="stock-pill stock-pill--low">Últimas <xsl:value-of select="stock"/> uds.</span>
            </xsl:when>
            <xsl:otherwise>
              <span class="stock-pill stock-pill--out">Agotado</span>
            </xsl:otherwise>
          </xsl:choose>
          <a class="btn btn--sm btn--outline" href="contact.html?producto={@id}">Cotizar</a>
        </div>
      </footer>
    </article>
  </xsl:template>

  <!-- Plantilla de fila de tabla accesible -->
  <xsl:template match="producto" mode="fila">
    <tr>
      <th scope="row"><code><xsl:value-of select="@id"/></code></th>
      <td><strong><xsl:value-of select="nombre"/></strong></td>
      <td><xsl:value-of select="@categoria"/></td>
      <td><xsl:value-of select="marca"/> — <span class="text-muted"><xsl:value-of select="modelo"/></span></td>
      <td><xsl:value-of select="especificaciones/spec[1]/@nombre"/>: <xsl:value-of select="especificaciones/spec[1]"/></td>
      <td><xsl:value-of select="garantia"/></td>
      <td>
        <xsl:choose>
          <xsl:when test="number(stock) &gt; 0">
            <span class="stock-pill stock-pill--ok"><xsl:value-of select="stock"/> uds.</span>
          </xsl:when>
          <xsl:otherwise>
            <span class="stock-pill stock-pill--out">Agotado</span>
          </xsl:otherwise>
        </xsl:choose>
      </td>
      <td class="num-cell"><strong>$<xsl:value-of select="format-number(number(precio), '#,##0.00')"/></strong></td>
    </tr>
  </xsl:template>
</xsl:stylesheet>

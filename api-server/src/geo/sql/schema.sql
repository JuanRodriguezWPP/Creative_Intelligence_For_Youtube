-- ============================================================================
-- GeoKey Intelligence — Esquema SQL Maestro Multi-País (LATAM)
-- Almacena exactamente las 68 columnas de enriquecimiento (country_code + 67
-- columnas fácticas de Overture Maps Places & Base Land Use + H3 L7).
-- Compatible con PostgreSQL (Cloud SQL) y DuckDB SQL embebido.
-- ============================================================================

CREATE TABLE IF NOT EXISTS overture_geokeys_catalog (
  -- 1. Clave de partición por país (ISO-2: MX, CO, CL, PE, AR, BR, etc.)
  country_code                                     VARCHAR(8) NOT NULL,

  -- 2-12. Identidad Geodésica H3 L7 y Base Demográfica/Territorial (11 cols)
  geokey                                           VARCHAR(32) NOT NULL,
  estado                                           VARCHAR(128),
  municipio                                        VARCHAR(160),
  latitud_centro_hexagono                          DOUBLE PRECISION,
  longitud_centro_hexagono                         DOUBLE PRECISION,
  nivel_resolucion_h3                              INTEGER,
  area_hexagono_km2                                DOUBLE PRECISION,
  poblacion_adultos_total                          BIGINT,
  densidad_adultos_por_km2                         DOUBLE PRECISION,
  estrato_socioeconomico_amai                      VARCHAR(32),
  gasto_promedio_estimado                          DOUBLE PRECISION,

  -- 13-16. Totales y Calidad Overture Maps Places (4 cols)
  total_negocios_y_lugares                         INTEGER NOT NULL DEFAULT 0,
  densidad_negocios_por_km2                        DOUBLE PRECISION NOT NULL DEFAULT 0,
  confianza_promedio_datos_overture                DOUBLE PRECISION,
  total_sucursales_de_marca_o_cadena               INTEGER NOT NULL DEFAULT 0,

  -- 17-40. 12 Macro-Categorías Raíz de Overture Places (cantidad + porcentaje = 24 cols)
  cantidad_comercio_y_tiendas                      INTEGER NOT NULL DEFAULT 0,
  porcentaje_comercio_y_tiendas                    DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_restaurantes_y_bebidas                  INTEGER NOT NULL DEFAULT 0,
  porcentaje_restaurantes_y_bebidas                DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_oficinas_y_servicios_profesionales      INTEGER NOT NULL DEFAULT 0,
  porcentaje_oficinas_y_servicios_profesionales    DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_belleza_y_cuidado_personal              INTEGER NOT NULL DEFAULT 0,
  porcentaje_belleza_y_cuidado_personal            DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_salud_clinicas_y_hospitales             INTEGER NOT NULL DEFAULT 0,
  porcentaje_salud_clinicas_y_hospitales           DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_transporte_y_movilidad                  INTEGER NOT NULL DEFAULT 0,
  porcentaje_transporte_y_movilidad                DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_escuelas_y_universidades                INTEGER NOT NULL DEFAULT 0,
  porcentaje_escuelas_y_universidades              DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_deporte_y_recreacion                    INTEGER NOT NULL DEFAULT 0,
  porcentaje_deporte_y_recreacion                  DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_museos_y_sitios_culturales              INTEGER NOT NULL DEFAULT 0,
  porcentaje_museos_y_sitios_culturales            DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_oficinas_gobierno_y_comunidad           INTEGER NOT NULL DEFAULT 0,
  porcentaje_oficinas_gobierno_y_comunidad         DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_cines_arte_y_entretenimiento            INTEGER NOT NULL DEFAULT 0,
  porcentaje_cines_arte_y_entretenimiento          DOUBLE PRECISION NOT NULL DEFAULT 0,
  cantidad_hoteles_y_hospedaje                     INTEGER NOT NULL DEFAULT 0,
  porcentaje_hoteles_y_hospedaje                   DOUBLE PRECISION NOT NULL DEFAULT 0,

  -- 41-45. 5 Sub-ejes Comerciales Estratégicos (5 cols)
  cantidad_agencias_talleres_y_gasolineras         INTEGER NOT NULL DEFAULT 0,
  cantidad_bancos_cajeros_y_finanzas               INTEGER NOT NULL DEFAULT 0,
  cantidad_supermercados_abarrotes_y_conveniencia  INTEGER NOT NULL DEFAULT 0,
  cantidad_restaurantes_cafeterias_y_comida_rapida INTEGER NOT NULL DEFAULT 0,
  cantidad_farmacias_consultorios_y_laboratorios   INTEGER NOT NULL DEFAULT 0,

  -- 46-55. Evidencia Dominante, Top Giros y Marcas Reales en Calle (10 cols)
  sector_principal_del_hexagono                    VARCHAR(128),
  cantidad_en_sector_principal                     INTEGER NOT NULL DEFAULT 0,
  tipo_negocio_mas_frecuente_1                     VARCHAR(128),
  cantidad_tipo_negocio_1                          INTEGER NOT NULL DEFAULT 0,
  tipo_negocio_mas_frecuente_2                     VARCHAR(128),
  cantidad_tipo_negocio_2                          INTEGER NOT NULL DEFAULT 0,
  tipo_negocio_mas_frecuente_3                     VARCHAR(128),
  cantidad_tipo_negocio_3                          INTEGER NOT NULL DEFAULT 0,
  principales_marcas_y_cadenas_presentes           TEXT,
  ejemplos_nombres_negocios_reales                 TEXT,

  -- 56-66. Uso de Suelo Overture Base Land Use (11 cols)
  total_zonas_uso_de_suelo_mapeadas                INTEGER NOT NULL DEFAULT 0,
  zonas_suelo_habitacional_residencial             INTEGER NOT NULL DEFAULT 0,
  zonas_suelo_parques_y_areas_verdes               INTEGER NOT NULL DEFAULT 0,
  zonas_suelo_recreativo_y_deportivo               INTEGER NOT NULL DEFAULT 0,
  zonas_suelo_campus_y_escuelas                    INTEGER NOT NULL DEFAULT 0,
  zonas_suelo_urbano_y_comercial                   INTEGER NOT NULL DEFAULT 0,
  zonas_suelo_agricola_y_cultivo                   INTEGER NOT NULL DEFAULT 0,
  zonas_suelo_hospitalario_y_medico                INTEGER NOT NULL DEFAULT 0,
  uso_de_suelo_predominante                        VARCHAR(128),
  cantidad_zonas_uso_predominante                  INTEGER NOT NULL DEFAULT 0,
  detalle_todos_los_usos_de_suelo                  TEXT,

  -- 67-68. Trazabilidad Técnica Overture Maps (2 cols)
  version_datos_overture_maps                      VARCHAR(64),
  metodo_geolocalizacion_aplicado                  VARCHAR(128),

  PRIMARY KEY (country_code, geokey)
);

CREATE INDEX IF NOT EXISTS idx_overture_catalog_country
  ON overture_geokeys_catalog (country_code);

CREATE INDEX IF NOT EXISTS idx_overture_catalog_geokey
  ON overture_geokeys_catalog (geokey);

CREATE TABLE IF NOT EXISTS overture_country_sync_log (
  sync_id            VARCHAR(64) PRIMARY KEY,
  country_code       VARCHAR(8) NOT NULL,
  overture_release   VARCHAR(64) NOT NULL,
  geokeys_synced     INTEGER NOT NULL DEFAULT 0,
  status             VARCHAR(32) NOT NULL,
  source_description TEXT,
  started_at         VARCHAR(64) NOT NULL,
  finished_at        VARCHAR(64)
);

/**
 * Recursos educativos y buscador de Maloka · pegar en «Code Snippets» (Ejecutar en todo el sitio).
 *
 * RECURSOS. Los materiales se editan UNA sola vez, en las 5 páginas por tipo (hijas de /descubre/recursos-educativos/).
 * De ahí se leen para las páginas por público, el buscador de recursos y el buscador del sitio.
 *   - Tarjeta de material: contenedor con enlace y clase CSS «mk-rec». Sus títulos se llaman, en la Estructura:
 *     Formato, Título, Texto, Público y Botón. Lo más fácil: duplicar una tarjeta y cambiar los textos y el enlace.
 *   - Portada de una colección: contenedor con clase «mk-col» (Etiqueta, Título, Texto); agrupa las tarjetas que siguen.
 *   - Público: sale en «Docentes», «Familias», etc. si el texto lo menciona; «Todo público» sale en todos.
 *
 *   [maloka_recursos publico="docentes"]        → materiales de un público, agrupados por tipo y con filtro
 *   [maloka_recursos titulos="Uno|Dos"]         → solo esos materiales, en ese orden
 *   [maloka_recursos_n tipo="aula"]             → «17 materiales» (también publico="…"; sin nada, solo el total: «34»; fin="gratis" → «34 materiales gratis»)
 *   [maloka_recursos_buscar]                    → campo «¿Qué estás buscando?» de Recursos educativos
 *   [maloka_recursos_resultados]                → donde aparecen los resultados de ese campo
 *
 * BUSCADOR DEL SITIO (plantilla «Búsqueda · Maloka V13»): [maloka_buscador]
 *   Sugerencias, accesos directos, páginas con sus palabras clave y respuestas rápidas: en las funciones de abajo.
 *   El índice se guarda 12 horas y se rehace solo al publicar o editar algo.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function maloka_rec_tipos() {
	return array(
		'aula'          => array( 'guias-para-el-aula', 'Guías para el aula', '#9FE8C8', 'Guías creadas por docentes para llevar la ciencia al salón de clase.' ),
		'visita'        => array( 'prepara-tu-visita', 'Prepara tu visita', '#FFE25C', 'Bitácoras y consejos para que tu grupo viva la visita como exploradores.' ),
		'programas'     => array( 'programas-educativos', 'Programas educativos', '#9CCBF2', 'Documentos de los programas de Maloka para colegios, familias y jóvenes.' ),
		'publicaciones' => array( 'informes-y-publicaciones', 'Informes y publicaciones', '#B4A5F5', 'Informes de resultados, libros y cajas de herramientas de nuestros proyectos.' ),
		'escucha'       => array( 'escucha', 'Escucha', '#F4A39A', 'El pódcast de Maloka: conversaciones para escuchar, pensar y actuar.' ),
	);
}

function maloka_rec_publicos() {
	return array(
		'docentes'    => '/docent/iu',
		'familias'    => '/famil/iu',
		'jovenes'     => '/j[oó]ven|orientador/iu',
		'comunidades' => '/comunidad|l[ií]der/iu',
		'aliados'     => '/aliad|investig/iu',
	);
}

function maloka_ic( $n, $t = 24 ) {
	$i = array(
		'search' => '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
		'ticket' => '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V14a2 2 0 0 0 0-4z"/><path d="M14.5 6.5v2M14.5 11v2M14.5 15.5v2"/>',
		'cal' => '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
		'users' => '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M21 20c0-2.6-1.6-4.8-4-5.6"/>',
		'help' => '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.4c-.7.3-1.1.8-1.1 1.6v.6"/><path d="M12 17h.01"/>',
		'clock' => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
		'pin' => '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
		'phone' => '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
		'file' => '<path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>',
		'compass' => '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
		'bulb' => '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
		'download' => '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
		'news' => '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
		'ext' => '<path d="M7 17L17 7M8 7h9v9"/>',
		'arrow' => '<path d="M5 12h14M13 6l6 6-6 6"/>',
		'arrowl' => '<path d="M19 12H5M11 6l-6 6 6 6"/>',
		'school' => '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v5"/>',
		'heart' => '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.4c0 5.4-7.5 10-7.5 10z"/>',
		'building' => '<path d="M4 20V7l8-3 8 3v13M2 20h20M9.5 20v-5h5v5M8 9.5h1M15 9.5h1M8 12.5h1M15 12.5h1"/>',
		'play' => '<path d="M8 5.5v13l10.5-6.5z"/>',
		'book' => '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7h6"/>',
		'flask' => '<path d="M9 3h6M10 3v6l-5.2 8.8A2.1 2.1 0 0 0 6.6 21h10.8a2.1 2.1 0 0 0 1.8-3.2L14 9V3M7.5 15h9"/>'
	);
	return '<svg width="' . (int) $t . '" height="' . (int) $t . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . ( isset( $i[ $n ] ) ? $i[ $n ] : '' ) . '</svg>';
}

/** Minúsculas y sin tildes, para comparar. */
function maloka_norm( $s ) {
	return trim( strtolower( remove_accents( html_entity_decode( wp_strip_all_tags( (string) $s ), ENT_QUOTES, 'UTF-8' ) ) ) );
}

function maloka_plano( $s ) {
	return trim( preg_replace( '/\s+/u', ' ', html_entity_decode( wp_strip_all_tags( str_replace( '<', ' <', (string) $s ) ), ENT_QUOTES, 'UTF-8' ) ) );
}

function maloka_corto( $s, $n = 150 ) {
	$s = maloka_plano( $s );
	return mb_strlen( $s ) > $n ? rtrim( mb_substr( $s, 0, $n - 1 ) ) . '…' : $s;
}

/** Datos de Elementor de una página. */
function maloka_el( $id ) {
	$d = get_post_meta( $id, '_elementor_data', true );
	$d = is_string( $d ) ? json_decode( $d, true ) : $d;
	return is_array( $d ) ? $d : array();
}

/** Recorre los elementos en orden; $f( $elemento, $id_de_ancla ) devuelve false para no entrar en sus hijos. */
function maloka_el_recorre( $els, $f, $ancla = '' ) {
	foreach ( $els as $e ) {
		$a = ! empty( $e['settings']['_element_id'] ) ? $e['settings']['_element_id'] : $ancla;
		if ( false !== $f( $e, $a ) && ! empty( $e['elements'] ) ) {
			maloka_el_recorre( $e['elements'], $f, $a );
		}
	}
}

/** Textos (por nombre en la Estructura) y foto de una tarjeta. */
function maloka_rec_partes( $e ) {
	$r = array( 'url' => isset( $e['settings']['link']['url'] ) ? $e['settings']['link']['url'] : '', 'img' => 0 );
	maloka_el_recorre(
		$e['elements'],
		function ( $h ) use ( &$r ) {
			$s = isset( $h['settings'] ) ? $h['settings'] : array();
			if ( isset( $h['widgetType'] ) && 'image' === $h['widgetType'] && ! empty( $s['image']['id'] ) ) {
				$r['img'] = (int) $s['image']['id'];
			} elseif ( ! empty( $s['_title'] ) ) {
				$r[ maloka_norm( $s['_title'] ) ] = maloka_plano( isset( $s['title'] ) ? $s['title'] : ( isset( $s['editor'] ) ? $s['editor'] : '' ) );
			}
		}
	);
	return $r;
}

/** Todos los materiales, leídos de las páginas por tipo. */
function maloka_recursos_todos() {
	static $todos = null;
	if ( null !== $todos ) {
		return $todos;
	}
	$todos = get_transient( 'maloka_recursos_v1' );
	if ( is_array( $todos ) ) {
		return $todos;
	}
	$todos = array();
	foreach ( maloka_rec_tipos() as $tipo => $t ) {
		$p = get_page_by_path( 'descubre/recursos-educativos/' . $t[0] );
		if ( ! $p || 'publish' !== $p->post_status ) {
			continue;
		}
		$col = null;
		maloka_el_recorre(
			maloka_el( $p->ID ),
			function ( $e ) use ( &$todos, &$col, $tipo ) {
				$c = ' ' . ( isset( $e['settings']['css_classes'] ) ? $e['settings']['css_classes'] : '' ) . ' ';
				if ( strpos( $c, ' mk-col ' ) !== false ) {
					$col = maloka_rec_partes( $e );
					return false;
				}
				if ( strpos( $c, ' mk-rec ' ) !== false ) {
					$r = maloka_rec_partes( $e ) + array( 'formato' => '', 'titulo' => '', 'texto' => '', 'publico' => '', 'boton' => '' );
					if ( '' !== $r['titulo'] ) {
						$r['tipo'] = $tipo;
						$r['col']  = $col;
						$r['para'] = array();
						foreach ( maloka_rec_publicos() as $id => $re ) {
							if ( preg_match( '/todo p[uú]blico/iu', $r['publico'] ) || preg_match( $re, $r['publico'] ) ) {
								$r['para'][] = $id;
							}
						}
						$todos[] = $r;
					}
					return false;
				}
			}
		);
	}
	set_transient( 'maloka_recursos_v1', $todos, 12 * HOUR_IN_SECONDS );
	return $todos;
}

add_action(
	'save_post',
	function () {
		delete_transient( 'maloka_recursos_v1' );
		delete_transient( 'maloka_indice_v1' );
	}
);
add_action(
	'elementor/document/after_save',
	function () {
		delete_transient( 'maloka_recursos_v1' );
		delete_transient( 'maloka_indice_v1' );
	}
);

function maloka_rec_css() {
	static $ya = false;
	if ( $ya ) {
		return '';
	}
	$ya = true;
	return '<style>
.mkr-cards{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;font-family:Montserrat,sans-serif}
.mkr-cards>li{margin:0}.mkr-cards>li[hidden],.mkr-g[hidden],.mkr-c[hidden]{display:none}
.mkr-card{display:grid;grid-template-rows:auto auto 1fr auto auto;gap:8px;height:100%;padding:20px;background:#fff;color:#231B2B!important;border-top:6px solid var(--c);text-decoration:none!important;transition:background-color .2s,transform .2s}
.mkr-card:hover{background:var(--c);transform:translateY(-4px)}
.mkr-card:focus-visible,.mkr-col:focus-visible,.mkr-f button:focus-visible{outline:3px solid #6B5BD6;outline-offset:2px}
.mkr-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.mkr-fmt{display:inline-grid;place-items:center;height:28px;padding:0 10px;background:#231B2B;color:var(--c);font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.mkr-t{font-size:17px;line-height:1.3;font-weight:700}
.mkr-x{font-size:14px;line-height:1.5;color:#4F4955}
.mkr-p{font-size:13px;line-height:1.4;font-weight:600;color:#6B5BD6}
.mkr-card:hover .mkr-x,.mkr-card:hover .mkr-p{color:#231B2B}
.mkr-l{justify-self:start;padding-bottom:2px;border-bottom:2px solid currentColor;font-size:14px;font-weight:700}
.mkr-cards>.mkr-dos{grid-column:span 2}
.mkr-card--img{grid-template-columns:minmax(0,5fr) minmax(0,6fr);grid-template-rows:none;gap:0;padding:0}
.mkr-img{display:block;aspect-ratio:1;overflow:hidden;background:#231B2B}.mkr-img img{width:100%;height:100%;object-fit:cover;display:block}
.mkr-cu{display:grid;grid-template-rows:auto auto 1fr auto auto;gap:8px;padding:24px}.mkr-card--img .mkr-t{font-size:22px;line-height:1.2}
.mkr-lista{display:grid;gap:56px;font-family:Montserrat,sans-serif}
.mkr-gt{display:flex;align-items:center;gap:14px;margin:0 0 20px;font:700 28px/1.2 Montserrat,sans-serif;color:#231B2B}
.mkr-gt a{color:inherit;text-decoration:none}.mkr-gt a:hover{text-decoration:underline;text-underline-offset:4px}
.mkr-n{display:grid;place-items:center;min-width:44px;height:44px;padding:0 8px;background:var(--c);font-size:20px}
.mkr-c+.mkr-c{margin-top:40px}
.mkr-col{display:grid;grid-template-columns:240px minmax(0,1fr);margin-bottom:16px;background:#231B2B;color:#fff!important;text-decoration:none!important;transition:box-shadow .2s}
.mkr-col:hover{box-shadow:8px 8px 0 var(--c)}
.mkr-col-f{overflow:hidden}.mkr-col-f img{width:100%;height:100%;object-fit:cover;display:block}
.mkr-col-t{display:grid;gap:6px;align-content:center;justify-items:start;padding:24px 28px;font-size:15px;line-height:1.5;color:#D9D3E0}
.mkr-col-k{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--c)}
.mkr-col-t b{font-size:24px;line-height:1.2;color:#fff}.mkr-col-l{margin-top:4px;border-bottom:2px solid currentColor;font-size:16px;font-weight:700;color:#fff}
.mkr-f{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 32px;font-family:Montserrat,sans-serif}
.mkr-f span{margin-right:12px;font-size:14px;font-weight:700;color:#231B2B}
.mkr-f button{min-height:44px;padding:0 18px;border:2px solid #231B2B;border-radius:0;background:transparent;color:#231B2B;font:600 15px Montserrat,sans-serif;cursor:pointer}
.mkr-f button:hover{background:#E9E4F9;color:#231B2B}.mkr-f button[aria-pressed=true]{background:#231B2B;color:#FFE25C}
@media(max-width:1024px){.mkr-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:767px){.mkr-cards{gap:8px}.mkr-card{padding:16px 14px}.mkr-t{font-size:15px}.mkr-x{display:none}
.mkr-cards>.mkr-dos{grid-column:1/-1}.mkr-card--img{padding:0;grid-template-columns:128px minmax(0,1fr)}.mkr-img{align-self:start}.mkr-cu{padding:14px}.mkr-card--img .mkr-t{font-size:17px}
.mkr-col{grid-template-columns:1fr}.mkr-col-f{height:160px}.mkr-col-t{padding:20px}.mkr-gt{font-size:22px}
.mkr-f span{flex-basis:100%}.mkr-f button{padding:0 12px;font-size:14px}}
</style>';
}

function maloka_rec_tarjeta( $r, $corto = false, $filtro = '' ) {
	$tt  = maloka_rec_tipos();
	$ext = 0 !== strpos( $r['url'], '/' );
	$ico = 'PDF' === strtoupper( $r['formato'] ) ? 'download' : ( 'SPOTIFY' === strtoupper( $r['formato'] ) ? 'play' : 'ext' );
	$in  = '<span class="mkr-top"><span class="mkr-fmt">' . esc_html( $r['formato'] ) . '</span>' . maloka_ic( $ico, 22 ) . '</span><span class="mkr-t">' . esc_html( $r['titulo'] ) . '</span>'
		. '<span class="mkr-x">' . ( $corto ? '' : esc_html( $r['texto'] ) ) . '</span><span class="mkr-p">' . esc_html( $r['publico'] ) . '</span><span class="mkr-l">' . esc_html( $r['boton'] ) . '</span>';
	if ( $r['img'] ) {
		$in = '<span class="mkr-img">' . wp_get_attachment_image( $r['img'], 'medium_large', false, array( 'alt' => '', 'loading' => 'lazy' ) ) . '</span><span class="mkr-cu">' . $in . '</span>';
	}
	return '<li' . ( $r['img'] ? ' class="mkr-dos"' : '' ) . ( $filtro ? ' hidden data-q="' . esc_attr( $filtro ) . '"' : '' ) . ' style="--c:' . $tt[ $r['tipo'] ][2] . '"><a class="mkr-card' . ( $r['img'] ? ' mkr-card--img' : '' ) . '" href="' . esc_url( $r['url'] ) . '"' . ( $ext ? ' target="_blank" rel="noopener"' : '' ) . '>' . $in . '</a></li>';
}

add_shortcode(
	'maloka_recursos',
	function ( $atts ) {
		$atts = shortcode_atts( array( 'publico' => '', 'titulos' => '' ), $atts );
		$todos = maloka_recursos_todos();
		if ( $atts['titulos'] ) {
			$h = '';
			foreach ( explode( '|', $atts['titulos'] ) as $t ) {
				foreach ( $todos as $r ) {
					if ( maloka_norm( $t ) === maloka_norm( $r['titulo'] ) ) {
						$h .= maloka_rec_tarjeta( $r );
						break;
					}
				}
			}
			return maloka_rec_css() . '<ul class="mkr-cards">' . $h . '</ul>';
		}
		$grupos = array();
		foreach ( $todos as $r ) {
			if ( in_array( $atts['publico'], $r['para'], true ) ) {
				$grupos[ $r['tipo'] ][ $r['col'] ? $r['col']['titulo'] : '' ][] = $r;
			}
		}
		$tt  = maloka_rec_tipos();
		$ord = array( 'visita', 'aula', 'programas', 'publicaciones', 'escucha' );
		$f   = '';
		$h   = '';
		foreach ( $ord as $id ) {
			if ( empty( $grupos[ $id ] ) ) {
				continue;
			}
			$n  = array_sum( array_map( 'count', $grupos[ $id ] ) );
			$f .= '<button type="button" aria-pressed="false" data-t="' . $id . '">' . esc_html( $tt[ $id ][1] ) . '</button>';
			$h .= '<section class="mkr-g" data-t="' . $id . '" style="--c:' . $tt[ $id ][2] . '"><h2 class="mkr-gt"><span class="mkr-n">' . $n . '</span><a href="' . esc_url( home_url( '/descubre/recursos-educativos/' . $tt[ $id ][0] . '/' ) ) . '">' . esc_html( $tt[ $id ][1] ) . '</a></h2>';
			foreach ( $grupos[ $id ] as $rs ) {
				$c  = $rs[0]['col'];
				$h .= '<div class="mkr-c">';
				if ( $c ) {
					$h .= '<a class="mkr-col" href="' . esc_url( $c['url'] ) . '"><span class="mkr-col-f">' . ( $c['img'] ? wp_get_attachment_image( $c['img'], 'medium_large', false, array( 'alt' => '', 'loading' => 'lazy' ) ) : '' ) . '</span><span class="mkr-col-t"><span class="mkr-col-k">Colección · ' . count( $rs ) . ' materiales</span><b>' . esc_html( $c['titulo'] ) . '</b><span>' . esc_html( isset( $c['texto'] ) ? $c['texto'] : '' ) . '</span><span class="mkr-col-l">Conoce el proyecto →</span></span></a>';
				}
				$h .= '<ul class="mkr-cards">';
				foreach ( $rs as $r ) {
					$h .= maloka_rec_tarjeta( $r, (bool) $c );
				}
				$h .= '</ul></div>';
			}
			$h .= '</section>';
		}
		$js = '<script>document.addEventListener("DOMContentLoaded",function(){var B=document.querySelectorAll(".mkr-f button");B.forEach(function(b){b.addEventListener("click",function(){B.forEach(function(x){x.setAttribute("aria-pressed",x===b)});document.querySelectorAll(".mkr-g").forEach(function(g){g.hidden=!!b.dataset.t&&g.dataset.t!==b.dataset.t})})})});</script>';
		return maloka_rec_css() . ( count( $grupos ) > 1 ? '<div class="mkr-f" role="group" aria-label="Tipo de material"><span>Tipo de material</span><button type="button" aria-pressed="true" data-t="">Todos</button>' . $f . '</div>' . $js : '' ) . '<div class="mkr-lista">' . $h . '</div>';
	}
);

add_shortcode(
	'maloka_recursos_n',
	function ( $atts ) {
		$atts = shortcode_atts( array( 'tipo' => '', 'publico' => '', 'fin' => '' ), $atts );
		$n    = 0;
		foreach ( maloka_recursos_todos() as $r ) {
			if ( ( ! $atts['tipo'] || $atts['tipo'] === $r['tipo'] ) && ( ! $atts['publico'] || in_array( $atts['publico'], $r['para'], true ) ) ) {
				$n++;
			}
		}
		if ( ! $atts['tipo'] && ! $atts['publico'] && ! $atts['fin'] ) {
			return (string) $n;
		}
		$g = 'gratis' === $atts['fin'] ? ' gratis' : ( 'flecha' === $atts['fin'] ? ' →' : '' );
		return $n . ( 1 === $n ? ' material' : ' materiales' ) . $g;
	}
);

add_shortcode(
	'maloka_recursos_buscar',
	function () {
		return '<style>.mkrb{display:grid;gap:8px;width:100%;max-width:560px;font-family:Montserrat,sans-serif;color:#231B2B}.mkrb label{font-size:15px;font-weight:700}
.mkrb-c{display:flex;align-items:center;gap:10px;height:60px;margin-right:6px;padding:0 18px;background:#fff;border:2px solid #231B2B;box-shadow:6px 6px 0 #FFE25C}.mkrb-c:focus-within{box-shadow:6px 6px 0 #6B5BD6}.mkrb-c svg{flex:none}
.mkrb-c input{flex:1;min-width:0;height:100%;padding:0;border:0;background:transparent;font:500 17px Montserrat,sans-serif;color:#231B2B;outline:none}.mkrb-m{min-height:1.4em;margin:6px 0 0;font-size:14px;color:#4F4955}</style>
<form class="mkrb" role="search" onsubmit="return false"><label for="mkrb-q">¿Qué estás buscando?</label><div class="mkrb-c">' . maloka_ic( 'search', 22 ) . '<input id="mkrb-q" type="search" placeholder="Ej.: bitácora, informe…" autocomplete="off" aria-describedby="mkrb-m"></div><p class="mkrb-m" id="mkrb-m" role="status"></p></form>
<script>document.addEventListener("DOMContentLoaded",function(){var q=document.getElementById("mkrb-q"),m=document.getElementById("mkrb-m"),R=document.getElementById("mkrb-r");if(!q||!R)return;var L=R.querySelectorAll("[data-q]"),z=function(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()};q.addEventListener("input",function(){var t=z(q.value),n=0;if(t.length<2){R.hidden=true;m.textContent="";return}L.forEach(function(i){var k=i.dataset.q.indexOf(t)>-1;i.hidden=!k;if(k)n++});R.hidden=!n;m.textContent=n?n+(n===1?" material encontrado":" materiales encontrados"):"No encontramos materiales con esa palabra. Prueba con otra o explora por tipo."})});</script>';
	}
);

add_shortcode(
	'maloka_recursos_resultados',
	function () {
		$tt = maloka_rec_tipos();
		$h  = '';
		foreach ( maloka_recursos_todos() as $r ) {
			$h .= maloka_rec_tarjeta( $r, false, maloka_norm( $r['titulo'] . ' ' . $r['texto'] . ' ' . $r['publico'] . ' ' . $r['formato'] . ' ' . ( $r['col'] ? $r['col']['titulo'] . ' ' . ( isset( $r['col']['texto'] ) ? $r['col']['texto'] : '' ) : '' ) . ' ' . $tt[ $r['tipo'] ][1] ) );
		}
		return maloka_rec_css() . '<div id="mkrb-r" hidden><ul class="mkr-cards">' . $h . '</ul></div>';
	}
);

/* ─────────────── Buscador del sitio ─────────────── */

/** Tipos de resultado, en el orden en que salen: singular, plural, color e ícono. */
function maloka_bus_grupos() {
	return array(
		'paginas'      => array( 'Página', 'Páginas', '#9FE8C8', 'file' ),
		'experiencias' => array( 'Experiencia', 'Experiencias', '#FFE25C', 'compass' ),
		'agenda'       => array( 'Evento', 'Eventos', '#9CCBF2', 'cal' ),
		'crea'         => array( 'Proyecto', 'Proyectos', '#F4A39A', 'bulb' ),
		'recursos'     => array( 'Recurso educativo', 'Recursos educativos', '#9FE8C8', 'download' ),
		'preguntas'    => array( 'Pregunta frecuente', 'Preguntas frecuentes', '#FFE25C', 'help' ),
		'noticias'     => array( 'Noticia', 'Noticias', '#B4A5F5', 'news' ),
	);
}

function maloka_bus_sugerencias() {
	return array( 'Horarios', 'Tarifas', 'Cine Domo', 'Laboratorios', 'Colegios', 'Cumpleaños', 'Cómo llegar', 'Maloka Puertas Abiertas' );
}

/** Páginas y secciones principales: título, dirección, resumen y palabras clave (sinónimos). */
function maloka_bus_paginas() {
	return array(
		array( 'Visítanos', 'visitanos/', 'Horarios, tarifas, combos, Cine Domo, cómo llegar, servicios y accesibilidad.', 'visita entradas boletas' ),
		array( 'Horarios', 'visitanos/#horarios', '', 'hora abierto abren cierran horario' ),
		array( 'Tarifas y combos', 'visitanos/#tarifas', 'Precios de las entradas, laboratorios y combos. Compra en TuBoleta.', 'precio precios costo valor entradas boletas comprar combo' ),
		array( 'Funciones del Cine Domo', 'visitanos/#funciones', 'Películas del Cine Domo, shows láser y artes escénicas.', 'pelicula peliculas domo laser funcion cartelera' ),
		array( 'Cómo llegar', 'visitanos/#llegar', 'Dirección, transporte público, parqueadero y mapa.', 'direccion ubicacion mapa parqueadero transmilenio bus' ),
		array( 'Servicios', 'visitanos/#servicios', 'Parqueadero, restaurante, confitería, wifi y canchas de pádel.', 'comida restaurante parqueadero wifi padel' ),
		array( 'Accesibilidad', 'visitanos/#accesibilidad', 'Información para personas con discapacidad y Maloka Puertas Abiertas.', 'discapacidad silla de ruedas accesible' ),
		array( 'Agéndate', 'agendate/', 'Programación de eventos, talleres, funciones y actividades.', 'eventos programacion calendario agenda' ),
		array( 'Ven en grupo', 'ven-en-grupo/', 'Salidas escolares, cumpleaños y eventos corporativos. Cotiza tu visita.', 'colegio colegios grupos cumpleanos empresas eventos cotizar cotizacion' ),
		array( 'Descubre', 'descubre/', 'Conoce Maloka, sus experiencias y los recursos educativos.', '' ),
		array( 'Experiencias', 'descubre/experiencias/', 'Salas interactivas, Cine Domo, laboratorios y exposiciones.', 'salas exposiciones' ),
		array( 'Conoce Maloka', 'descubre/conoce-maloka/', 'Quiénes somos, historia, equipo e informes de gestión.', 'quienes somos historia mision' ),
		array( 'Recursos educativos', 'descubre/recursos-educativos/', 'Guías, bitácoras, informes y publicaciones gratis para descargar.', 'descargas guias material docentes' ),
		array( 'Crea con Maloka', 'crea-con-maloka/', 'Programas, proyectos y alianzas para llevar la ciencia a más lugares.', 'proyectos alianzas programas' ),
		array( 'Noticias', 'noticias/', 'Lo más reciente de Maloka.', 'prensa novedades' ),
		array( 'Preguntas frecuentes', 'preguntas-frecuentes/', 'Respuestas sobre la visita, los grupos, los eventos y Maloka.', 'faq dudas ayuda' ),
		array( 'Maloka Puertas Abiertas', 'maloka-puertas-abiertas-mpa/', 'Acceso gratuito para docentes, estratos 1 y 2, Sisbén y personas con discapacidad.', 'mpa gratis gratuito beneficio' ),
		array( 'Contacto', 'contacto/', 'WhatsApp, teléfono, correo y PQRSF.', 'telefono whatsapp correo pqrsf contactar' ),
		array( 'Contratación', 'contratacion/', 'Convocatorias y procesos de contratación de Maloka.', 'convocatorias proveedores licitacion' ),
		array( 'ESAL', 'esal/', 'Documentos de Maloka como entidad sin ánimo de lucro.', 'documentos sin animo de lucro dian' ),
		array( 'Tratamiento de datos', 'tratamiento-de-datos/', 'Política de tratamiento de datos personales.', 'privacidad datos personales habeas data' ),
		array( 'Cancelaciones y devoluciones', 'cancelaciones-y-devoluciones/', 'Condiciones de cancelación y devolución de dinero.', 'reembolso devolver dinero cancelar' ),
	);
}

function maloka_bus_horario() {
	if ( ! function_exists( 'maloka_rango' ) ) {
		return '';
	}
	$s = maloka_rango( 'semana' );
	$f = maloka_rango( 'finde' );
	return $s === $f ? "Todos los días, {$s}" : "Lunes a viernes, {$s}. Sábados, domingos y festivos, {$f}";
}

/** Precio que sigue a un título en Visítanos (así no hay que cambiarlo aquí). */
function maloka_bus_precio( $titulo ) {
	$p = get_page_by_path( 'visitanos' );
	$v = false;
	$r = '';
	if ( $p ) {
		maloka_el_recorre(
			maloka_el( $p->ID ),
			function ( $e ) use ( &$v, &$r, $titulo ) {
				$t = isset( $e['settings']['title'] ) && is_string( $e['settings']['title'] ) ? maloka_plano( $e['settings']['title'] ) : '';
				if ( ! $r && $v && preg_match( '/^\$\s?[\d.]+/', $t, $m ) ) {
					$r = $m[0];
				}
				if ( maloka_norm( $t ) === maloka_norm( $titulo ) ) {
					$v = true;
				}
			}
		);
	}
	return $r;
}

/** Respuesta rápida según lo buscado: etiqueta, título, detalle, botón, dirección, color e ícono. */
function maloka_bus_rapida( $q ) {
	if ( false === strpos( $q, 'puertas abiertas' ) && preg_match( '/\b(horari|horas?\b|abre|abiert|cierra)/', $q ) && maloka_bus_horario() ) {
		return array( 'Horario', maloka_bus_horario(), rtrim( wp_strip_all_tags( do_shortcode( '[maloka_venta]' ) ), '. ' ) . '. Horario para público general. Los grupos ingresan según su reserva.', 'Ver horarios', 'visitanos/#horarios', '#FFE25C', 'clock' );
	}
	if ( preg_match( '/\b(precio|tarifa|boleta|entrada|costo|cuanto (vale|cuesta))/', $q ) ) {
		$a = maloka_bus_precio( 'Recorrido guiado' );
		$b = maloka_bus_precio( 'Laboratorios Maloka' );
		return array( 'Tarifas', $a ? "Recorrido guiado: {$a}" : 'Entradas, laboratorios y combos', ( $b ? "Laboratorios desde {$b} y combos con descuento. " : '' ) . 'Compra en línea en TuBoleta.', 'Ver tarifas y combos', 'visitanos/#tarifas', '#9FE8C8', 'ticket' );
	}
	if ( preg_match( '/\b(direcc|llegar|ubicac|donde queda|mapa|parquead|transmilenio)/', $q ) ) {
		return array( 'Cómo llegar', 'Carrera 68D #24A-51, Bogotá', 'Sector Salitre. Parqueadero para carros, motos y bicicletas.', 'Ver cómo llegar', 'visitanos/#llegar', '#9CCBF2', 'pin' );
	}
	if ( preg_match( '/\b(contact|telefon|whatsapp|correo|llamar|pqrs)/', $q ) ) {
		return array( 'Contacto', '(601) 427 2707', 'También por WhatsApp y correo. Respondemos de lunes a viernes.', 'Ver todos los canales', 'contacto/', '#B4A5F5', 'phone' );
	}
	return null;
}

/** Índice: g grupo, t título, u dirección, d resumen, k palabras clave, i foto, f fecha. */
function maloka_bus_indice() {
	$it = get_transient( 'maloka_indice_v1' );
	if ( is_array( $it ) ) {
		return $it;
	}
	$it  = array();
	$ya  = array( (int) get_option( 'page_on_front' ) => 1 );
	foreach ( maloka_bus_paginas() as $p ) {
		$ruta = preg_replace( '/#.*/', '', $p[1] );
		$pp   = get_page_by_path( untrailingslashit( $ruta ) );
		if ( ! $pp || 'publish' !== $pp->post_status ) {
			continue;
		}
		$ya[ $pp->ID ] = 1;
		$d = 'Horarios' === $p[0] ? rtrim( maloka_bus_horario(), '.' ) . '. ' . rtrim( wp_strip_all_tags( do_shortcode( '[maloka_venta]' ) ), '. ' ) . '.' : $p[2];
		$it[] = array( 'g' => 'paginas', 't' => $p[0], 'u' => home_url( '/' . $p[1] ), 'd' => $d, 'k' => $p[3] );
	}
	foreach ( get_posts( array( 'post_type' => 'page', 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'title', 'order' => 'ASC' ) ) as $p ) {
		if ( isset( $ya[ $p->ID ] ) || $p->post_password ) {
			continue;
		}
		$ruta = get_page_uri( $p );
		$g    = 0 === strpos( $ruta, 'descubre/experiencias/' ) ? 'experiencias' : ( 0 === strpos( $ruta, 'crea-con-maloka/' ) ? 'crea' : ( 0 === strpos( $ruta, 'descubre/recursos-educativos/' ) ? 'recursos' : 'paginas' ) );
		$d    = '';
		$i    = (int) get_post_thumbnail_id( $p );
		maloka_el_recorre(
			maloka_el( $p->ID ),
			function ( $e ) use ( &$d, &$i ) {
				$s = isset( $e['settings'] ) ? $e['settings'] : array();
				if ( ! $d && ! empty( $s['editor'] ) && mb_strlen( maloka_plano( $s['editor'] ) ) > 40 ) {
					$d = maloka_corto( $s['editor'] );
				}
				foreach ( array( 'background_image', 'image' ) as $c ) {
					if ( ! $i && ! empty( $s[ $c ]['id'] ) ) {
						$i = (int) $s[ $c ]['id'];
					}
				}
			}
		);
		$t = get_the_title( $p );
		if ( strpos( $ruta, '/para/' ) ) {
			$t = 'Recursos ' . mb_strtolower( mb_substr( $t, 0, 1 ) ) . mb_substr( $t, 1 );
		}
		$it[] = array( 'g' => $g, 't' => maloka_plano( $t ), 'u' => get_permalink( $p ), 'd' => $d, 'k' => 'recursos' === $g ? 'recursos educativos' : '', 'i' => 'paginas' === $g ? '' : (string) wp_get_attachment_image_url( $i, 'medium' ) );
	}
	foreach ( maloka_recursos_todos() as $r ) {
		$it[] = array( 'g' => 'recursos', 't' => $r['titulo'], 'u' => 0 === strpos( $r['url'], '/' ) ? home_url( $r['url'] ) : $r['url'], 'x' => 1, 'd' => $r['texto'], 'k' => $r['formato'] . ' ' . $r['publico'] . ( $r['col'] ? ' ' . $r['col']['titulo'] : '' ), 'i' => $r['img'] ? (string) wp_get_attachment_image_url( $r['img'], 'medium' ) : '' );
	}
	foreach ( get_posts( array( 'post_type' => array( 'post', 'eventos' ), 'post_status' => 'publish', 'numberposts' => -1 ) ) as $p ) {
		$ev = 'eventos' === $p->post_type;
		$tx = get_the_terms( $p, $ev ? 'tipo_evento' : 'category' );
		$f  = $ev ? preg_replace( '/\D/', '', (string) get_post_meta( $p->ID, 'fecha', true ) ) : get_the_date( 'Ymd', $p );
		$it[] = array(
			'g'  => $ev ? 'agenda' : 'noticias',
			'id' => $p->ID,
			't'  => maloka_plano( get_the_title( $p ) ),
			'u'  => get_permalink( $p ),
			'd'  => maloka_corto( $p->post_excerpt ? $p->post_excerpt : strip_shortcodes( mb_substr( $p->post_content, 0, 1500 ) ) ),
			'k'  => ( is_array( $tx ) ? implode( ' ', wp_list_pluck( $tx, 'name' ) ) : '' ) . ( $ev ? ' ' . get_post_meta( $p->ID, 'lugar', true ) : '' ),
			'i'  => (string) get_the_post_thumbnail_url( $p, 'medium' ),
			'f'  => substr( $f, 0, 8 ),
		);
	}
	$faq = get_page_by_path( 'preguntas-frecuentes' );
	if ( $faq ) {
		$u = get_permalink( $faq );
		maloka_el_recorre(
			maloka_el( $faq->ID ),
			function ( $e, $a ) use ( &$it, $u ) {
				if ( isset( $e['widgetType'], $e['settings']['tabs'] ) && 'accordion' === $e['widgetType'] ) {
					foreach ( $e['settings']['tabs'] as $t ) {
						$it[] = array( 'g' => 'preguntas', 't' => maloka_plano( $t['tab_title'] ), 'u' => $u . ( $a ? "#{$a}" : '' ), 'd' => maloka_corto( $t['tab_content'] ), 'k' => '' );
					}
				}
			}
		);
	}
	foreach ( $it as &$x ) {
		$x['n'] = maloka_norm( $x['t'] );
		$x['b'] = $x['n'] . ' ' . maloka_norm( $x['d'] . ' ' . $x['k'] );
	}
	unset( $x );
	set_transient( 'maloka_indice_v1', $it, 12 * HOUR_IN_SECONDS );
	return $it;
}

/** Marca en amarillo las palabras buscadas, sin importar tildes ni mayúsculas. */
function maloka_bus_marca( $s, $ps ) {
	$cs = preg_split( '//u', (string) $s, -1, PREG_SPLIT_NO_EMPTY );
	$n  = '';
	$en = array();
	foreach ( $cs as $i => $c ) {
		$k  = strtolower( remove_accents( $c ) );
		$n .= $k;
		for ( $j = 0, $l = strlen( $k ); $j < $l; $j++ ) {
			$en[] = $i;
		}
	}
	$m = array();
	foreach ( $ps as $p ) {
		$o = 0;
		while ( false !== ( $o = strpos( $n, $p, $o ) ) ) {
			for ( $j = $o; $j < $o + strlen( $p ); $j++ ) {
				$m[ $en[ $j ] ] = 1;
			}
			$o += strlen( $p );
			if ( 's' === substr( $n, $o, 1 ) && ! preg_match( '/[a-z0-9]/', substr( $n, $o + 1, 1 ) ) ) {
				$m[ $en[ $o ] ] = 1;
			}
		}
	}
	$h  = '';
	$on = false;
	foreach ( $cs as $i => $c ) {
		if ( isset( $m[ $i ] ) !== $on ) {
			$h .= $on ? '</mark>' : '<mark>';
			$on = ! $on;
		}
		$h .= esc_html( $c );
	}
	return $h . ( $on ? '</mark>' : '' );
}

function maloka_bus_css() {
	return '<style>
.mkb{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;font-family:Montserrat,sans-serif;color:#231B2B}.mkb a{color:#231B2B;text-decoration:none}.mkb ul,.mkb ol{list-style:none;margin:0;padding:0}.mkb p{margin:0}.mkb svg{flex:none}
.mkb-form{display:grid;gap:8px;margin:0}.mkb-form label{font-size:15px;font-weight:600}
.mkb-campo{display:flex;align-items:center;height:60px;padding-left:16px;border:2px solid #231B2B;background:#fff}.mkb-campo:focus-within{box-shadow:0 0 0 3px #B4A5F5}
.mkb-campo input[type=search]{flex:1;min-width:0;height:100%;padding:0 14px;border:0;border-radius:0;background:transparent;font:500 18px Montserrat,sans-serif;color:#231B2B;outline:none;-webkit-appearance:none}
.mkb-campo button{align-self:stretch;padding:0 28px;border:0;border-left:2px solid #231B2B;border-radius:0;background:#FFE25C;color:#231B2B;font:700 16px Montserrat,sans-serif;cursor:pointer}.mkb-campo button:hover,.mkb-campo button:focus-visible{background:#231B2B;color:#FFE25C}
.mkb a:focus-visible{outline:3px solid #6B5BD6;outline-offset:2px}
.mkb-k{padding-bottom:12px;font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}.mkb-ay{display:grid;grid-template-columns:minmax(0,1fr);gap:32px;margin-top:20px}.mkb-msg,.mkb-wa{font-size:17px;line-height:1.5}
.mkb-wa a{font-weight:700;text-decoration:underline;text-underline-offset:4px}
.mkb-sug,.mkb-fil,.mkb-pag{display:flex;flex-wrap:wrap;gap:8px}
.mkb-sug a{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border:2px solid #231B2B;font-size:16px;font-weight:600}.mkb-sug a:hover{background:#231B2B;color:#FFE25C}
.mkb-acc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.mkb-acc a{display:grid;gap:8px;align-content:start;height:100%;padding:24px;background:var(--c);transition:transform .2s,box-shadow .2s}.mkb-acc a:hover{transform:translateY(-4px);box-shadow:0 8px 0 #231B2B}
.mkb-i{display:grid;place-items:center;width:52px;height:52px;margin-bottom:6px;background:#231B2B;color:var(--c)}.mkb-acc b{font-size:20px;line-height:1.2}.mkb-acc small{font-size:15px;line-height:1.45}
.mkb-res{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-top:16px}
.mkb-rap{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:20px;align-items:center;padding:24px 28px;background:var(--c)}.mkb-rap .mkb-i{width:64px;height:64px;margin:0}.mkb-rap-k{font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}.mkb-rap b{display:block;margin:2px 0 4px;font-size:24px;line-height:1.2}.mkb-rap-d{font-size:15px;line-height:1.5}
.mkb-rap a{padding:12px 18px;background:#231B2B;color:var(--c);font-weight:700;white-space:nowrap}
.mkb-n{font-size:15px;color:#4F4955}
.mkb-fil a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:2px solid #231B2B;font-size:15px;font-weight:600}.mkb-fil a:hover{background:#F4F1EC}.mkb-fil a[aria-current]{background:#231B2B;color:#FFE25C}
.mkb-lista{border-top:1px solid rgba(35,27,43,.16)}.mkb-lista>li>a{display:grid;grid-template-columns:120px minmax(0,1fr);gap:24px;align-items:center;padding:20px 0;border-bottom:1px solid rgba(35,27,43,.16)}.mkb-lista a:hover .mkb-t{text-decoration:underline;text-underline-offset:4px}
.mkb-f{display:grid;place-items:center;width:120px;height:120px;overflow:hidden;background:var(--c)}.mkb-f img{width:100%;height:100%;object-fit:cover;display:block}
.mkb-tx{display:grid;gap:8px;justify-items:start;min-width:0}.mkb-meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13px;color:#4F4955}.mkb-chip{padding:4px 10px;font-weight:700;color:#231B2B;background:var(--c)}
.mkb-t{font-size:22px;line-height:1.25;font-weight:700;overflow-wrap:anywhere}.mkb-d{max-width:80ch;font-size:15px;line-height:1.5;color:#4F4955}.mkb mark{background:#FFE25C;color:inherit;padding:0 2px}
.mkb-pag{margin-top:8px}.mkb-pag a,.mkb-pag span{display:inline-grid;place-items:center;min-width:44px;height:44px;padding:0 12px;border:2px solid #231B2B;font-weight:700}.mkb-pag a:hover{background:#FFE25C}.mkb-pag span[aria-current]{background:#231B2B;color:#fff}.mkb-pag .mkb-pt{border:0;min-width:0;padding:0 4px}
@media(max-width:1024px){.mkb-acc{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:767px){.mkb-campo{height:56px;padding-left:12px}.mkb-campo input[type=search]{padding:0 10px;font-size:16px}.mkb-campo button{padding:0 16px}.mkb-acc{gap:10px}.mkb-acc a{padding:18px}.mkb-acc b{font-size:17px}.mkb-acc small{display:none}
.mkb-rap{grid-template-columns:48px minmax(0,1fr);padding:20px}.mkb-rap .mkb-i{width:48px;height:48px}.mkb-rap b{font-size:20px}.mkb-rap a{grid-column:1/-1;justify-self:start}
.mkb-lista>li>a{grid-template-columns:72px minmax(0,1fr);gap:14px;padding:14px 0}.mkb-f{width:72px;height:72px}.mkb-t{font-size:17px}.mkb-d{font-size:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}}
</style>';
}

add_shortcode(
	'maloka_buscador',
	function () {
		// phpcs:disable WordPress.Security.NonceVerification
		$q    = isset( $_GET['s'] ) && is_string( $_GET['s'] ) ? mb_substr( trim( sanitize_text_field( wp_unslash( $_GET['s'] ) ) ), 0, 100 ) : '';
		$tipo = isset( $_GET['tipo'] ) && is_string( $_GET['tipo'] ) ? sanitize_key( $_GET['tipo'] ) : '';
		$pag  = isset( $_GET['pagina'] ) ? max( 1, absint( $_GET['pagina'] ) ) : 1;
		// phpcs:enable
		$gr = maloka_bus_grupos();
		if ( ! isset( $gr[ $tipo ] ) ) {
			$tipo = '';
		}
		$nq = maloka_norm( $q );
		$ps = array_values(
			array_filter(
				preg_split( '/[^a-z0-9]+/', $nq ),
				function ( $p ) {
					return strlen( $p ) > 1 && ! in_array( $p, array( 'de', 'del', 'la', 'el', 'los', 'las', 'en', 'para', 'por', 'con', 'un', 'una', 'al', 'es', 'que', 'se' ), true );
				}
			)
		);
		// «laboratorios» también encuentra «laboratorio».
		$ps = array_map(
			function ( $p ) {
				return strlen( $p ) > 4 && 's' === substr( $p, -1 ) ? substr( $p, 0, -1 ) : $p;
			},
			$ps
		);
		$url = function ( $a ) use ( $q ) {
			return esc_url( add_query_arg( array_map( 'rawurlencode', array_filter( array_merge( array( 's' => $q ), $a ) ) ), home_url( '/' ) ) );
		};

		$h = maloka_bus_css() . '<div class="mkb"><form class="mkb-form" role="search" action="' . esc_url( home_url( '/' ) ) . '" method="get"><label for="mkb-q">Buscar en Maloka</label><div class="mkb-campo">' . maloka_ic( 'search', 22 ) . '<input id="mkb-q" name="s" type="search" value="' . esc_attr( $q ) . '" placeholder="Ej.: cumpleaños, Cine Domo" autocomplete="off"><button type="submit">Buscar</button></div></form>';

		$r = array();
		if ( $ps ) {
			$cont = array_flip( get_posts( array( 'post_type' => array( 'post', 'eventos' ), 'post_status' => 'publish', 's' => $q, 'numberposts' => 400, 'fields' => 'ids' ) ) );
			foreach ( maloka_bus_indice() as $x ) {
				$todas = true;
				$enT   = true;
				foreach ( $ps as $p ) {
					$todas = $todas && false !== strpos( $x['b'], $p );
					$enT   = $enT && false !== strpos( $x['n'], $p );
				}
				if ( ! $todas && ! ( isset( $x['id'] ) && isset( $cont[ $x['id'] ] ) ) ) {
					continue;
				}
				$x['p'] = ( $enT ? 4 : 0 ) + ( 0 === strpos( $x['n'], $ps[0] ) ? 2 : 0 ) + ( $todas ? 1 : 0 );
				$r[]    = $x;
			}
			$orden = array_flip( array_keys( $gr ) );
			usort(
				$r,
				function ( $a, $b ) use ( $orden ) {
					if ( $a['g'] !== $b['g'] ) {
						return $orden[ $a['g'] ] - $orden[ $b['g'] ];
					}
					if ( $a['p'] !== $b['p'] ) {
						return $b['p'] - $a['p'];
					}
					return strcmp( isset( $b['f'] ) ? $b['f'] : '', isset( $a['f'] ) ? $a['f'] : '' );
				}
			);
		}
		$rap = $ps ? maloka_bus_rapida( $nq ) : null;
		$hr  = '';
		if ( $rap ) {
			$hr = '<div class="mkb-rap" style="--c:' . $rap[5] . '"><span class="mkb-i">' . maloka_ic( $rap[6], 28 ) . '</span><span><span class="mkb-rap-k">' . esc_html( $rap[0] ) . '</span><b>' . esc_html( $rap[1] ) . '</b><span class="mkb-rap-d">' . esc_html( $rap[2] ) . '</span></span><a href="' . esc_url( home_url( '/' . $rap[4] ) ) . '">' . esc_html( $rap[3] ) . ' →</a></div>';
		}

		if ( ! $r ) {
			if ( $hr ) {
				$h .= '<div class="mkb-res">' . $hr . '</div>';
			}
			$h .= '<div class="mkb-ay">';
			if ( '' !== $q && ! $rap ) {
				$h .= '<p class="mkb-msg" role="status">No encontramos resultados para «' . esc_html( $q ) . '». Revisa la ortografía o prueba con otra palabra.</p>';
			}
			$h .= '<div><p class="mkb-k">Lo más buscado</p><ul class="mkb-sug">';
			foreach ( maloka_bus_sugerencias() as $s ) {
				$h .= '<li><a href="' . esc_url( add_query_arg( 's', rawurlencode( $s ), home_url( '/' ) ) ) . '">' . esc_html( $s ) . '</a></li>';
			}
			$h .= '</ul></div><div><p class="mkb-k">Accesos directos</p><ul class="mkb-acc">';
			foreach ( array(
				array( 'Visítanos', 'Horarios, tarifas y cómo llegar', 'visitanos/', '#FFE25C', 'ticket' ),
				array( 'Agéndate', 'Eventos y programación', 'agendate/', '#9CCBF2', 'cal' ),
				array( 'Ven en grupo', 'Colegios, cumpleaños y empresas', 'ven-en-grupo/', '#F4A39A', 'users' ),
				array( 'Preguntas frecuentes', 'Resolvemos tus dudas', 'preguntas-frecuentes/', '#B4A5F5', 'help' ),
			) as $a ) {
				$h .= '<li><a href="' . esc_url( home_url( '/' . $a[2] ) ) . '" style="--c:' . $a[3] . '"><span class="mkb-i">' . maloka_ic( $a[4], 28 ) . '</span><b>' . esc_html( $a[0] ) . '</b><small>' . esc_html( $a[1] ) . '</small></a></li>';
			}
			$h .= '</ul></div>';
			if ( '' !== $q ) {
				$h .= '<p class="mkb-wa">¿No encuentras lo que buscas? <a href="https://wa.me/573102237548" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></p>';
			}
			return $h . '</div></div>';
		}

		$por = array_count_values( wp_list_pluck( $r, 'g' ) );
		if ( $tipo && empty( $por[ $tipo ] ) ) {
			$tipo = '';
		}
		$fil = '';
		if ( count( $por ) > 1 ) {
			$fil = '<nav class="mkb-fil" aria-label="Filtrar por tipo"><a href="' . $url( array() ) . '"' . ( $tipo ? '' : ' aria-current="true"' ) . '>Todos (' . count( $r ) . ')</a>';
			foreach ( $gr as $id => $g ) {
				if ( ! empty( $por[ $id ] ) ) {
					$fil .= '<a href="' . $url( array( 'tipo' => $id ) ) . '"' . ( $tipo === $id ? ' aria-current="true"' : '' ) . '>' . esc_html( $g[ 1 === $por[ $id ] ? 0 : 1 ] ) . ' (' . $por[ $id ] . ')</a>';
				}
			}
			$fil .= '</nav>';
		}
		if ( $tipo ) {
			$r = array_values(
				array_filter(
					$r,
					function ( $x ) use ( $tipo ) {
						return $x['g'] === $tipo;
					}
				)
			);
		}
		$n   = count( $r );
		$tot = (int) ceil( $n / 10 );
		$pag = min( $pag, $tot );
		$h  .= '<div class="mkb-res">' . $hr . '<p class="mkb-n">' . $n . ( 1 === $n ? ' resultado' : ' resultados' ) . '</p>' . $fil . '<ol class="mkb-lista">';
		foreach ( array_slice( $r, ( $pag - 1 ) * 10, 10 ) as $x ) {
			$g  = $gr[ $x['g'] ];
			$ts = ! empty( $x['f'] ) ? strtotime( $x['f'] . ' 12:00:00 UTC' ) : 0;
			$h .= '<li><a href="' . esc_url( $x['u'] ) . '"' . ( empty( $x['x'] ) ? '' : ' target="_blank" rel="noopener"' ) . ' style="--c:' . $g[2] . '"><span class="mkb-f">' . ( empty( $x['i'] ) ? maloka_ic( $g[3], 36 ) : '<img src="' . esc_url( $x['i'] ) . '" alt="" loading="lazy" decoding="async">' ) . '</span><span class="mkb-tx"><span class="mkb-meta"><span class="mkb-chip">' . esc_html( $g[0] ) . '</span>' . ( $ts ? '<span>' . esc_html( wp_date( 'j \d\e F \d\e Y', $ts ) ) . '</span>' : '' ) . '</span><span class="mkb-t">' . maloka_bus_marca( $x['t'], $ps ) . ( empty( $x['x'] ) ? '' : ' ' . maloka_ic( 'ext', 18 ) ) . '</span>' . ( $x['d'] ? '<span class="mkb-d">' . maloka_bus_marca( $x['d'], $ps ) . '</span>' : '' ) . '</span></a></li>';
		}
		$h .= '</ol>';
		if ( $tot > 1 ) {
			$h .= '<nav class="mkb-pag" aria-label="Páginas de resultados">';
			$pt = false;
			for ( $i = 1; $i <= $tot; $i++ ) {
				if ( 1 === $i || $tot === $i || abs( $i - $pag ) <= 1 ) {
					$h .= $i === $pag ? '<span aria-current="page">' . $i . '</span>' : '<a href="' . $url( array( 'tipo' => $tipo, 'pagina' => (string) $i ) ) . '">' . $i . '</a>';
					$pt = false;
				} elseif ( ! $pt ) {
					$h .= '<span class="mkb-pt">…</span>';
					$pt = true;
				}
			}
			$h .= ( $pag < $tot ? '<a href="' . $url( array( 'tipo' => $tipo, 'pagina' => (string) ( $pag + 1 ) ) ) . '">Siguiente →</a>' : '' ) . '</nav>';
		}
		return $h . '</div></div>';
	}
);

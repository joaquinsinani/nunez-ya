/* NuñezYA — comportamiento compartido.
   No usa base de datos: las preferencias quedan solo en este navegador (localStorage). */

(function () {
    var raiz = document.documentElement;

    function leer(clave, porDefecto) {
        try {
            var v = localStorage.getItem('nunezya-' + clave);
            return v === null ? porDefecto : v;
        } catch (e) { return porDefecto; }
    }
    function guardar(clave, valor) {
        try { localStorage.setItem('nunezya-' + clave, valor); } catch (e) { /* sin almacenamiento */ }
    }

    // El modo oscuro se guarda solo durante la sesión: al abrir la app de nuevo,
    // siempre arranca en modo claro. Solo cambia si el usuario lo activa en Configuraciones.
    function leerSesion() {
        try { return sessionStorage.getItem('nunezya-oscuro') === '1'; } catch (e) { return false; }
    }
    function guardarSesion(oscuro) {
        try { sessionStorage.setItem('nunezya-oscuro', oscuro ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
    }

    // Tema: se aplica de inmediato (este script va en <head>) para evitar el "parpadeo".
    // No se mira la configuración del sistema: el punto de partida es siempre el modo claro.
    function aplicarTema(oscuro) {
        if (oscuro) { raiz.setAttribute('data-tema', 'oscuro'); }
        else { raiz.removeAttribute('data-tema'); }
    }
    aplicarTema(leerSesion());

    document.addEventListener('DOMContentLoaded', function () {

        // Formularios sin servidor: validan y pasan a la página siguiente.
        document.querySelectorAll('form[data-destino]').forEach(function (f) {
            f.addEventListener('submit', function (e) {
                e.preventDefault();
                window.location.href = f.getAttribute('data-destino');
            });
        });

        // Botón "Volver": regresa a la página anterior si existe.
        document.querySelectorAll('a[data-volver]').forEach(function (a) {
            a.addEventListener('click', function (e) {
                if (window.history.length > 1 && document.referrer.indexOf(location.origin) === 0) {
                    e.preventDefault();
                    window.history.back();
                }
            });
        });

        // Pie fijo: se mide su alto real para que nada quede tapado.
        var pie = document.querySelector('.pie');
        if (pie) {
            var medir = function () { raiz.style.setProperty('--pie-alto', pie.offsetHeight + 'px'); };
            medir();
            window.addEventListener('resize', medir);
            if (window.ResizeObserver) { new ResizeObserver(medir).observe(pie); }
        }

        // Aviso "Reporte enviado" en el inicio.
        var aviso = document.getElementById('aviso');
        if (aviso && /[?&]enviado=1/.test(location.search)) { aviso.hidden = false; }

        // Interruptores de Configuraciones.
        document.querySelectorAll('input[data-ajuste]').forEach(function (input) {
            var clave = input.getAttribute('data-ajuste');
            input.checked = clave === 'oscuro' ? leerSesion() : leer(clave, '1') === '1';
            input.addEventListener('change', function () {
                if (clave === 'oscuro') {
                    guardarSesion(input.checked);
                    aplicarTema(input.checked);
                } else {
                    guardar(clave, input.checked ? '1' : '0');
                }
            });
        });

        // Mapa: pines y lista se resaltan juntos.
        var pines = document.querySelectorAll('.mapa-marco .pin[data-id]');
        var puntos = document.querySelectorAll('.punto[data-id]');
        function activar(id) {
            document.querySelectorAll('[data-id]').forEach(function (el) {
                el.classList.toggle('is-activo', el.getAttribute('data-id') === id);
                if (el.classList.contains('punto')) { el.setAttribute('aria-pressed', el.getAttribute('data-id') === id); }
            });
        }
        pines.forEach(function (p) { p.addEventListener('click', function () { activar(p.getAttribute('data-id')); }); });
        puntos.forEach(function (p) { p.addEventListener('click', function () { activar(p.getAttribute('data-id')); }); });
        if (pines.length) {
            var desdeUrl = location.hash.replace('#', '');
            activar(document.querySelector('.pin[data-id="' + desdeUrl + '"]') ? desdeUrl : pines[0].getAttribute('data-id'));
        }
    });
})();

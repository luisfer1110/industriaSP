// Inicialización de librerías visuales y utilidades
(function(){
  // AOS desde CDN si está disponible
  function initAOS(){
    if (typeof AOS !== 'undefined' && AOS && typeof AOS.init === 'function') {
      AOS.init({
        once: true,
        duration: 600,
        easing: 'ease-out',
        offset: 80,
      });
      console.log('[AOS] initialized');
    }
  }

  // Esperar a que el DOM esté listo
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    initAOS();
  } else {
    document.addEventListener('DOMContentLoaded', initAOS);
  }
})();
/** Clave de sessionStorage: la animación de arranque solo se ve una vez por apertura de la app. */
export const SPLASH_SESSION_KEY = "st-splash";

/**
 * Se ejecuta en el <head>, antes de pintar: si la app instalada ya enseñó la
 * animación en esta apertura, marca el documento para que no vuelva a salir
 * al recargar. La capa la dibuja src/components/SplashScreen.tsx.
 */
export const splashGuardScript = `(function(){try{var m=window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches;if(!m)return;if(sessionStorage.getItem("${SPLASH_SESSION_KEY}")){document.documentElement.setAttribute("data-splash","done")}else{sessionStorage.setItem("${SPLASH_SESSION_KEY}","1")}}catch(e){}})();`;

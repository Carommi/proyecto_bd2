warning: in the working copy of 'Frontend/app.js', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'Frontend/catalogo.js', LF will be replaced by CRLF the next time Git touches it
[1mdiff --git a/Frontend/app.js b/Frontend/app.js[m
[1mindex 6347645..0c70e76 100644[m
[1m--- a/Frontend/app.js[m
[1m+++ b/Frontend/app.js[m
[36m@@ -65,17 +65,34 @@[m [mfunction convertirArchivoABase64(archivo) {[m
 [m
 // Mostrar vista inmediata cuando el usuario escoge una iamgen de su PC[m
 [m
[31m-if (imagenArchivo) {[m
[32m+[m[32m// Mostrar vista previa cuando el usuario selecciona una imagen[m
[32m+[m[32mif (imagenArchivo && vistaPreviaImagen && contenedorVistaPrevia) {[m
     imagenArchivo.addEventListener("change", async (e) => {[m
         const archivo = e.target.files[0];[m
[32m+[m
         if (!archivo) {[m
[32m+[m[32m            contenedorVistaPrevia.style.display = "none";[m
             return;[m
[32m+[m[32m        }[m
[32m+[m
[32m+[m[32m        if (!archivo.type.startsWith("image/")) {[m
[32m+[m[32m            alert("Selecciona un archivo de imagen válido.");[m
[32m+[m[32m            imagenArchivo.value = "";[m
[32m+[m[32m            contenedorVistaPrevia.style.display = "none";[m
[32m+[m[32m            return;[m
[32m+[m[32m        }[m
 [m
[32m+[m[32m        try {[m
             const base64 = await convertirArchivoABase64(archivo);[m
[32m+[m
             vistaPreviaImagen.src = base64;[m
[32m+[m[32m            textoVistaPrevia.textContent = archivo.name;[m
             contenedorVistaPrevia.style.display = "flex";[m
[32m+[m[32m        } catch (error) {[m
[32m+[m[32m            console.error("Error al mostrar la imagen:", error);[m
[32m+[m[32m            alert("No se pudo cargar la vista previa.");[m
         }[m
[31m-    })[m
[32m+[m[32m    });[m
 }[m
 [m
 // 1. Función para consultar los productos y mostrarlos en el DOM (READ)[m
[36m@@ -102,7 +119,7 @@[m [masync function cargarProductos() {[m
 [m
             elemento.innerHTML = `[m
         <div>[m
[31m-            <img src = "${urlFoto}" alt = "${producto.nombre}" class="producto-imagen"/>[m
[32m+[m[32m            <img src = "${urlfoto}" alt = "${producto.nombre}" class="producto-imagen"/>[m
         </div>[m
         <div class ="producto-info">[m
          <div>[m
[36m@@ -187,7 +204,7 @@[m [mif (formulario) {[m
 [m
             let imagenBase64 = null;[m
             if (archivoSeleccionado) {[m
[31m-                imagenBase64 = await convertirArchivoBase64(archivoSeleccionado);[m
[32m+[m[32m                imagenBase64 = await convertirArchivoABase64(archivoSeleccionado);[m
             }[m
             const respuesta = await fetch(id ? `${API_URL}/productos/${id}` : `${API_URL}/productos`, {[m
                 method: id ? "PUT" : "POST",[m
[1mdiff --git a/Frontend/catalogo.js b/Frontend/catalogo.js[m
[1mindex 9ebcfc7..e38720d 100644[m
[1m--- a/Frontend/catalogo.js[m
[1m+++ b/Frontend/catalogo.js[m
[36m@@ -97,16 +97,42 @@[m [mfunction mostrarProductos() {[m
     imagen.alt = `Imagen de ${p.nombre}`;[m
     imagen.loading = "lazy";[m
 [m
[31m-    if (p.imagen_url) {[m
[31m-      imagen.src = p.imagen_url;[m
[32m+[m[32m    const rutasImagenes = {[m
[32m+[m[32m      "macbook": "./img/macbook-pro-16-m3-max.svg",[m
[32m+[m[32m      "samsung": "./img/samsung-galaxy-s24-ultra.svg",[m
[32m+[m[32m      "dell": "./img/dell-xps-15.svg",[m
[32m+[m[32m      "sony": "./img/sony-wh-1000xm5.svg",[m
[32m+[m[32m      "logitech": "./img/logitech-mx-master-3s.svg",[m
[32m+[m[32m      "lg c3": "./img/lg-c3-oled-55.svg",[m
[32m+[m[32m      "ipad": "./img/ipad-air-m2.svg",[m
[32m+[m[32m      "asus": "./img/asus-rog-swift-pg27aqdm.svg",[m
[32m+[m[32m      "playstation": "./img/playstation-5-slim.svg",[m
[32m+[m[32m      "keychron": "./img/keychron-q1-pro.svg",[m
[32m+[m[32m      "mouse gamer": "./img/mouse-gamer-inalambrico.svg",[m
[32m+[m[32m      "monitor 24": "./img/monitor-24-fhd.svg",[m
[32m+[m[32m      "tarjeta de video": "./img/tarjeta-video-nvidia.svg",[m
[32m+[m[32m      "ssd": "./img/ssd-m2-1tb.svg",[m
[32m+[m[32m      "procesador": "./img/procesador-cpu.svg"[m
[32m+[m[32m    };[m
[32m+[m
[32m+[m[32m    const nombreProducto = p.nombre.toLocaleLowerCase("es");[m
[32m+[m
[32m+[m[32m    const imagenEncontrada = Object.entries(rutasImagenes).find([m
[32m+[m[32m      ([nombre]) => nombreProducto.includes(nombre)[m
[32m+[m[32m    );[m
 [m
[31m-      imagen.onerror = () => {[m
[31m-        imagen.style.display = "none";[m
[31m-      };[m
[31m-    } else {[m
[32m+[m[32m    imagen.src = imagenEncontrada[m
[32m+[m[32m      ? imagenEncontrada[1][m
[32m+[m[32m      : (p.imagen_url || "");[m
[32m+[m
[32m+[m[32m    if (!imagen.src) {[m
       imagen.style.display = "none";[m
     }[m
 [m
[32m+[m[32m    imagen.onerror = () => {[m
[32m+[m[32m      imagen.style.display = "none";[m
[32m+[m[32m    };[m
[32m+[m
     // Información[m
     const info = document.createElement("div");[m
 [m

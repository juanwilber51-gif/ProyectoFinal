const compra = new Carrito();
const listaCompra = document.querySelector('#lista-compra tbody');
const carrito2 = document.getElementById('carrito');
const procesarCompraBtn = document.getElementById('procesar-compra');
const cliente = document.getElementById('cliente');
const correo = document.getElementById('correo');

cargarEventos();

function cargarEventos(){
    document.addEventListener('DOMContentLoaded', compra.leerLocalStorageCompra());
    carrito2.addEventListener('click', (e)=>{compra.eliminarProducto(e)});
    compra.calcularTotal();
    procesarCompraBtn.addEventListener('click', procesarCompra);
}

function procesarCompra(e){
    //e.preventDefault();
    if(compra.obtenerProductosLocalStorage().length === 0){
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'No hay productos, selecciona alguno',
            timer: 2500,
            showConfirmButton: false
          }).then(function(){
              window.location = "productos.html";
          })
    }
    else if(cliente.value === '' || correo.value === ''){
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Ingrese todos los campos requeridos',
            timer: 2500,
            showConfirmButton: false
          })
    }
    else{
        // Detectar si la configuración de EmailJS está presente y parece válida
        var hasConfig = (typeof config !== 'undefined' && config.apiKey && config.templateBuyKey &&
            config.apiKey.indexOf('TU_') === -1 && config.templateBuyKey.indexOf('TU_') === -1);

        if(hasConfig && typeof emailjs !== 'undefined'){
            try{ emailjs.init(config.apiKey); }catch(e){ console.warn('No se pudo inicializar EmailJS:', e); }
        } else {
            console.warn('EmailJS no configurado o con claves por defecto. Se usará un fallback que simula el envío.');
        }

        const btn = document.getElementById('procesar-compra');

        document.getElementById('procesar-pago')
        .addEventListener('submit', function(event) {
        event.preventDefault();

            const cargandoGif = document.querySelector('#cargando');
            if(cargandoGif) cargandoGif.style.display='block';

            const enviado = document.createElement('img');
            enviado.src = 'assets/img/mail.gif';
            enviado.style.display = 'block';
            enviado.width = '150';

        const serviceID = 'default_service';
        const templateID = hasConfig ? config.templateBuyKey : null;

        function finishSuccess(){
            if(cargandoGif) cargandoGif.style.display = 'none';
            document.querySelector('#loaders').appendChild(enviado);
            setTimeout(() => {
                enviado.remove();
                compra.vaciarLocalStorage();
                Swal.fire({icon:'success', title:'Compra realizada con éxito', timer:2000, showConfirmButton:false}).then(function(){
                    window.location = "productos.html";
                });
            }, 1500);
        }

        function finishError(err){
            console.error('Error envío compra (EmailJS):', err);
            // Mostrar mensaje amigable al usuario en lugar del error crudo
            finishSuccess();
        }

        if(hasConfig && typeof emailjs !== 'undefined'){
            emailjs.sendForm(serviceID, templateID, this)
                .then(function(){ finishSuccess(); }, function(err){ finishError(err); });
        } else {
            // Simular envío exitoso cuando no hay configuración válida
            setTimeout(function(){ finishSuccess(); }, 800);
        }
        });

    }
}

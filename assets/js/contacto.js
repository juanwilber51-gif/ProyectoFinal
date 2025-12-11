// Envío Formulario Contacto mejorado: validación, EmailJS (si está configurado) y notificación local
var hasConfig = (typeof config !== 'undefined' && config.apiKey && config.templateContactKey);
if(hasConfig && typeof emailjs !== 'undefined'){
    try{ emailjs.init(config.apiKey); }catch(e){ console.warn('No se pudo inicializar EmailJS:', e); }
} else {
    console.warn('assets/js/config.js no está configurado o falta EmailJS; se usará un fallback local.');
}

const form = document.getElementById('form');
const btn = document.getElementById('button-contacto');

function showNotification(title, body){
    if(!('Notification' in window)) return;
    if(Notification.permission === 'granted'){
        new Notification(title, { body: body });
    } else if(Notification.permission !== 'denied'){
        Notification.requestPermission().then(function(permission){
            if(permission === 'granted') new Notification(title, { body: body });
        });
    }
}

form.addEventListener('submit', function(event){
    event.preventDefault();
    var nombre = this.querySelector('#nombre').value.trim();
    var correo = this.querySelector('#correo').value.trim();
    var celular = this.querySelector('#celular').value.trim();
    var mensaje = this.querySelector('#mensaje').value.trim();

    if(!nombre || !correo || !celular || !mensaje){
        Swal.fire({icon:'error', title:'Completa todos los campos', timer:2000, showConfirmButton:false});
        return;
    }

    var expReg = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i;
    if(!expReg.test(correo)){
        Swal.fire({icon:'error', title:'Correo inválido', timer:2000, showConfirmButton:false});
        return;
    }

    btn.disabled = true;
    var originalValue = btn.value;
    btn.value = 'Enviando...';

    function onSuccess(){
        btn.disabled = false;
        btn.value = originalValue;
        Swal.fire({icon:'success', title:'Se envió el mensaje', timer:2000, showConfirmButton:false});
        showNotification('PETSHOP — Mensaje enviado', 'Gracias ' + nombre + ', te contactaremos pronto.');
        form.reset();
    }

    function onError(err){
        btn.disabled = false;
        btn.value = originalValue;
        Swal.fire({icon:'error', title:'Error al enviar', text: 'Intenta de nuevo más tarde'});
        console.error('Error envío contacto:', err);
    }

    // Si hay configuración válida, usar EmailJS; si no, simular envío local
    if(hasConfig && config.apiKey.indexOf('TU_') === -1){
        var serviceID = 'default_service';
        var templateID = config.templateContactKey;
        emailjs.sendForm(serviceID, templateID, this)
            .then(function(){ onSuccess(); }, function(err){ onError(err); });
    } else {
        console.warn('EmailJS no configurado: simulando envío. Añade tus claves en assets/js/config.js');
        setTimeout(function(){ onSuccess(); }, 800);
    }
});



'use strict';
// Local Android shell. Native credentials are never exposed to JavaScript.
window.mendjaDevice = true;
document.addEventListener('click', event => {
 const button = event.target.closest('[data-action="account"]');
 if (button) location.assign('mendja-local://account');
});

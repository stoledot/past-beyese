export function csrfHeaders(){const token=document.cookie.split('; ').find(x=>x.startsWith('csrf_token='))?.split('=').slice(1).join('=');return {'X-CSRF-Token':decodeURIComponent(token??'')};}

if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)
let install=document.createElement('button')
install.textContent='Instal·la el joc'
install.style.cssText='top:calc(max(5%,env(safe-area-inset-top)) + 58px);border-radius:24px;width:134px;height:36px;font:600 14px system-ui'
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault()
 document.body.append(install)
 install.onclick=async()=>{install.remove();await e.prompt()}
})
window.addEventListener('appinstalled',()=>install.remove())

export function toastAlert(success, msg){
    let toastElement = document.createElement('div');
    toastElement.classList.add("toast-alert");
    toastElement.innerHTML = `
        ${success ? 
            `<span class="material-symbols-outlined toast-icon-success">check_circle</span>` :
            `<span class="material-symbols-outlined toast-icon-error">error</span>`
        }
        <p class="toast-msg"></p>
    `;

    toastElement.querySelector(".toast-msg").textContent = `${msg}.`;

    return toastElement;
}
import { toastAlert } from "./toastAlert.js";

export function redirect(id, param, page){
    let url = new URL(`./${page}`, window.location.origin + window.location.pathname);
    url.searchParams.set(param, id);
    window.location.href = url.href; 
}

export function formatDate(date = new Date()){
    let  day = date.getDate();
    let  month = date.getMonth() + 1;
    let  year = date.getFullYear();

    let hours = date.getHours();
    let minutes = date.getMinutes();
    let seconds = date.getSeconds();

    let ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12 || 12;

    hours = hours.toString().padStart(2, "0");
    minutes = minutes.toString().padStart(2, "0");
    seconds = seconds.toString().padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds} ${ampm}`;
}

export function toggleDialogs(show, dial = null){
    if(show){
        document.body.append(dial);
        dial.style.display = "flex";
    }else{
        dial.remove();
        dial = null;
    }

    document.body.classList.toggle("no-scroll");
}

export function toggleToast(isSuccess, msg){
    document.querySelector(".toast-alert")?.remove();

    let toast = toastAlert(isSuccess, msg);
    document.body.append(toast);

    toast.offsetHeight;
    toast.classList.add("show");

    setTimeout(() => {
        toast.remove();
    }, 4000);
}

export function debounce(func, delay){
    let timer;

    return function(...args){
        clearTimeout(timer);
        timer = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    }
}
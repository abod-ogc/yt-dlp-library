export function validate(condition, callback, inputArgs){
    if(!condition){
        callback(inputArgs.target, true, inputArgs.msg);
        return false;
    }else{
        callback(inputArgs.target, false);
        return true;
    }
}

export function setInputErrState(target, errStateToggle, msg = ""){
    target.classList.toggle("err-state", errStateToggle);

    let errMsgBlock = target.closest(".input-area").querySelector(".input-err-msg");
    if(errMsgBlock){
        errMsgBlock.classList.toggle("active", errStateToggle);
        errMsgBlock.textContent = errStateToggle ? msg : "";
    }
}

export default {
    validate,
    setInputErrState
}
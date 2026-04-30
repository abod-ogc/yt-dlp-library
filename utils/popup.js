export function popup(alertType, msg, callback, args = null){
    let dial = document.createElement('div');
    dial.classList.add("popup-dialog");
    dial.innerHTML = `
        <div class="dialog-container">
            <h2 class="popup-msg"></h2>
            
            <!-- <div class="popup-btns">
                <button class="cancel-btn secondary-btn">Cancel</button>
                <button class="except-btn primary-btn">Ok</button>
            </div> -->
        </div>
    `;

    let popupMsg = dial.querySelector(".popup-msg");
    popupMsg.textContent = msg;

    const close = () => {
        dial.remove();
        dial = null;
        document.body.classList.remove("no-scroll");
    };

    let dialogContainer = dial.querySelector(".dialog-container");
    if(alertType === "confirm"){
        let popupBtnsContainer = document.createElement('div');
        popupBtnsContainer.classList.add("popup-btns");
        popupBtnsContainer.innerHTML = `
            <button class="cancel-btn secondary-btn">Cancel</button>
            <button class="except-btn primary-btn">Ok</button>
        `;

        let exceptBtn = popupBtnsContainer.querySelector(".except-btn");
        let cancelBtn = popupBtnsContainer.querySelector(".cancel-btn");

        exceptBtn.addEventListener('click', () => {
            callback(args);
            close();
        });

        cancelBtn.addEventListener('click', close);
        dialogContainer.append(popupBtnsContainer);
    }else{
        let okBtn = document.createElement('button');
        okBtn.className = "ok-btn primary-btn";
        okBtn.textContent = "Ok";
        okBtn.addEventListener('click', close);
        dialogContainer.append(okBtn);
    }

    document.body.append(dial);
    dial.style.display = "flex";
}
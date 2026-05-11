class MySelect extends HTMLElement {
    static {
        const componentName = document.currentScript?.dataset.name;
        if (!customElements.get(componentName)) {
            customElements.define(componentName, this);
            console.log(`Компонент "${componentName}" зарегистрирован`);
        }
    }

    #selectButton;
    #selectPopup;
    #selectPopupSearch;
    #optionsBox;

    constructor() {
        super()
    }

    connectedCallback(){
        this.#createTemplate();
        
        this.#renderOptions() 

    }



    #createTemplate() {
        const template = document.createElement("template");
        template.innerHTML = `
            <button class="select-button"></button>
 
            <div class="select-popup">
                <input placeholder="Search..." />
                <div class="select-popup-options"></div>
            </div>
        `;

        this.append(template.content.cloneNode(true));

        this.#selectButton = this.querySelector(".select-button");
        this.#selectPopup = this.querySelector(".select-popup");
        this.#selectPopupSearch = this.querySelector(".select-popup-search");
        this.#optionsBox = this.querySelector(".select-popup-options");
    }


    #renderOptions() {
        const inputOptions = Array.from(this.querySelectorAll('option'))
        if (inputOptions.length === 0){ 
            return
        };


        const options = inputOptions.map(option => ({
            value: option.value,
            text: option.textContent.trim()
        }))


        const newContainer = this.#createOptionsContainer(options);

        if (this.#optionsBox) {
            this.#optionsBox.replaceWith(newContainer);
            this.#optionsBox = newContainer;
        }

        inputOptions.forEach(option => option.remove());

    }


    #createOptionsContainer(optionsData) {
        const optionTemplate = document.createElement('template');
        optionTemplate.innerHTML = `
            <label class="option" data-value="">
                <input type="checkbox" />
                <span class="option-text"></span>
            </label>
        `;

        const container = document.createElement('div');
        container.className = 'select-popup-options';

        for (const { value, text } of optionsData) {
            const clone = optionTemplate.content.cloneNode(true);
            const label = clone.querySelector('.option');
            const checkbox = clone.querySelector('input');
            const textSpan = clone.querySelector('.option-text');

            label.dataset.value = value;
            checkbox.value = value;
            textSpan.textContent = text;

            container.appendChild(clone);
        }

        return container;
    }
}

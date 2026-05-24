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
    #shadow;
    #boundTogglePopup;
    #boundCloseOnOutsideClick;
    #optionsData = [];
    #value = [];

    constructor() {
        super()
    }

    get value() {
        return [...this.#value];
    }

    set value(val) {
        this.#value = Array.from(val || []);
        this.#updateButtonText();
        this.#syncCheckboxes();
        this.dispatchEvent(new CustomEvent('change', {
            bubbles: true,
            detail: { value: [...this.#value] }
        }));
    }

    connectedCallback(){
        this.#shadow = this.attachShadow({ mode: "open" });
        this.#createTemplate();
        this.#renderOptions();
        this.#bindOutsideClick();
    }

    disconnectedCallback() {
        this.#selectButton.removeEventListener('click', this.#boundTogglePopup);
        document.removeEventListener('click', this.#boundCloseOnOutsideClick);
    }

    #togglePopup() {
        this.#selectPopup.classList.toggle("open");
        if (this.#selectPopup.classList.contains("open")) {
            this.#selectPopupSearch.focus();
        }
    }

    #bindOutsideClick() {
        this.#boundCloseOnOutsideClick = (e) => {
            if (!this.contains(e.target)) {
                this.#selectPopup.classList.remove("open");
            }
        };
        document.addEventListener('click', this.#boundCloseOnOutsideClick);
    }

    #createTemplate() {
        const template = document.createElement("template");
        template.innerHTML = `
            <style>
                :host {
                    position: relative;
                    display: inline-block;
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                    width: 100%;
                    min-width: 250px;
                    }
                  
                .select-button {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    width: 100%;
                    padding: 0.5rem 0.75rem;
                    font-size: 1rem;
                    font-weight: 400;
                    line-height: 1.5;
                    color: var(--multiselect-text-color);
                    background-color: var(--multiselect-bg);
                    border: 1px solid var(--multiselect-border);
                    border-radius: 0.375rem;
                    transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
                    cursor: pointer;
                    }

                .select-button:hover {
                    border-color: var(--multiselect-hover-border);
                    }

                .select-button:focus {
                    border-color: var(--multiselect-focus-border);
                    outline: 0;
                    box-shadow: 0 0 0 0.2rem var(--multiselect-focus-ring);
                    }

                .select-button::after {
                    content: "";
                    display: inline-block;
                    margin-left: 0.255em;
                    vertical-align: 0.255em;
                    border-top: 0.3em solid;
                    border-right: 0.3em solid transparent;
                    border-bottom: 0;
                    border-left: 0.3em solid transparent;
                    color: var(--multiselect-placeholder-color);
                    }

                .select-popup {
                    display: none;
                    position: absolute;
                    top: 100%;
                    left: 0;
                    z-index: 1000;
                    width: 100%;
                    margin-top: 0.125rem;
                    background-color: var(--multiselect-panel-bg);
                    border: 1px solid var(--multiselect-border);
                    border-radius: 0.375rem;
                    box-shadow: var(--multiselect-panel-shadow);
                    }

                .select-popup.open {
                    display: block;
                    }

                .select-popup input[type="text"] {
                    display: block;
                    width: calc(100% - 1.5rem);
                    margin: 0.75rem;
                    padding: 0.375rem 0.75rem;
                    font-size: 0.875rem;
                    line-height: 1.5;
                    color: var(--multiselect-text-color);
                    background-color: var(--multiselect-bg);
                    border: 1px solid var(--multiselect-filter-border);
                    border-radius: 0.375rem;
                    transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
                    }

                .select-popup input[type="text"]:focus {
                    border-color: var(--multiselect-focus-border);
                    outline: 0;
                    box-shadow: 0 0 0 0.2rem var(--multiselect-focus-ring);
                    }

                .select-popup-options {
                    max-height: 200px;
                    overflow-y: auto;
                    padding: 0.25rem 0;
                    margin: 0;
                    }

                .option {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 0.75rem;
                    margin: 0;
                    cursor: pointer;
                    transition: background-color 0.15s ease-in-out;
                    font-size: 0.875rem;
                    color: var(--multiselect-text-color);
                    }

                .option:hover {
                    background-color: var(--multiselect-option-hover-bg);
                    }

                .option:has(input:checked) {
                    background-color: var(--multiselect-option-selected-bg);
                    color: var(--multiselect-option-selected-color);
                    font-weight: 500;
                    }

                .option input[type="checkbox"] {
                    width: 1rem;
                    height: 1rem;
                    margin: 0;
                    cursor: pointer;
                    accent-color: var(--multiselect-focus-border);
                    flex-shrink: 0;
                    }
                .option-text {
                    flex: 1;
                    line-height: 1.4;
                    }
                .select-popup-options::-webkit-scrollbar {
                    width: 6px;
                    }
                .select-popup-options::-webkit-scrollbar-track {
                    background: #f1f1f1;
                    border-radius: 3px;
                    }
                .select-popup-options::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 3px;
                    }
                .select-popup-options::-webkit-scrollbar-thumb:hover {
                    background: #94a3b8;
                    }
        </style>
            <button class="select-button"></button>
            <div class="select-popup">
                <input placeholder="Search..."  class="select-popup-search" />
                <div class="select-popup-options"></div>
            </div>
        `;

        this.#shadow.append(template.content.cloneNode(true));

        this.#selectButton = this.#shadow.querySelector(".select-button");
        this.#selectPopup = this.#shadow.querySelector(".select-popup");
        this.#selectPopupSearch = this.#shadow.querySelector(".select-popup-search");
        this.#optionsBox = this.#shadow.querySelector(".select-popup-options");

        this.#selectButton.addEventListener('click', this.#boundTogglePopup = (e) => {
            e.stopPropagation();
            this.#togglePopup();
        });
    }


    #renderOptions() {
        const inputOptions = Array.from(this.querySelectorAll('option'))
        if (inputOptions.length === 0){ 
            return
        };

        this.#optionsData = inputOptions.map(option => ({
            value: option.value,
            text: option.textContent.trim()
        }))

        const newContainer = this.#createOptionsContainer(this.#optionsData);

        if (this.#optionsBox) {
            this.#optionsBox.replaceWith(newContainer);
            this.#optionsBox = newContainer;
        }

        inputOptions.forEach(option => option.remove());
        this.#updateButtonText();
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

            checkbox.addEventListener('change', (e) => {
                e.stopPropagation();
                if (checkbox.checked) {
                    if (!this.#value.includes(value)) {
                        this.#value.push(value);
                    }
                } else {
                    this.#value = this.#value.filter(v => v !== value);
                }
                this.#updateButtonText();
                this.dispatchEvent(new CustomEvent('change', {
                    bubbles: true,
                    detail: { value: [...this.#value] }
                }));
            });

            container.appendChild(clone);
        }

        return container;
    }

    #updateButtonText() {
        if (!this.#selectButton) return;
        if (this.#value.length === 0) {
            const placeholder = this.getAttribute('placeholder') || 'Выберите...';
            this.#selectButton.textContent = placeholder;
        } else if (this.#value.length === 1) {
            const selected = this.#optionsData.find(o => o.value === this.#value[0]);
            this.#selectButton.textContent = selected ? selected.text : this.#value[0];
        } else {
            this.#selectButton.textContent = `Выбрано ${this.#value.length}`;
        }
    }

    #syncCheckboxes() {
        if (!this.#optionsBox) return;
        const checkboxes = this.#optionsBox.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(cb => {
            cb.checked = this.#value.includes(cb.value);
        });
    }
}

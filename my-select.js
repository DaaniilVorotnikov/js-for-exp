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
    #optionsData = [];
    #selectedValues = new Set();
    #isOpen = false;
    #outsideClickHandler = null;

    constructor() {
        super();
    }

    connectedCallback() {
        this.#shadow = this.attachShadow({ mode: "open" });
        this.#createTemplate();
        this.#collectOptions();
        this.#renderOptions();
        this.#updateButtonText();

        this.#selectButton.removeEventListener('click', () => this.#openPopup());
        this.#selectButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.#isOpen ? this.#closePopup() : this.#openPopup();
        });
    }

    disconnectedCallback() {
        this.#removeOutsideClickListener();
    }

    #collectOptions() {
        const originalOptions = Array.from(this.querySelectorAll('option'));
        this.#optionsData = originalOptions.map(opt => ({
            value: opt.value,
            text: opt.textContent.trim(),
            selected: opt.hasAttribute('selected') || opt.selected
        }));
        this.#selectedValues.clear();
        for (let opt of this.#optionsData) {
            if (opt.selected) this.#selectedValues.add(opt.value);
        }
        originalOptions.forEach(opt => opt.remove());
        this.#syncValueAttribute();
    }

    #renderOptions() {
        const filterText = this.#selectPopupSearch ? this.#selectPopupSearch.value : '';
        const newContainer = this.#createOptionsContainer(this.#optionsData, filterText);
        if (this.#optionsBox) {
            this.#optionsBox.replaceWith(newContainer);
            this.#optionsBox = newContainer;
        }
    }

    #createOptionsContainer(optionsData, filterText = '') {
        const container = document.createElement('div');
        container.className = 'select-popup-options';
        
        const filtered = optionsData.filter(opt =>
            opt.text.toLowerCase().includes(filterText.toLowerCase())
        );
        
        for (const { value, text } of filtered) {
            const label = document.createElement('label');
            label.className = 'option';
            if (this.#selectedValues.has(value)) { 
                label.classList.add('selected') 
            };
            
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.value = value;
            cb.checked = this.#selectedValues.has(value);
            
            const span = document.createElement('span');
            span.className = 'option-text';
            span.textContent = text;
            
            label.append(cb, span);
            
            label.addEventListener('click', (e) => {
                e.stopPropagation();
                cb.checked = !cb.checked;
                this.#onOptionToggle(value, cb.checked);
            });
            cb.addEventListener('change', (e) => {
                e.stopPropagation();
                this.#onOptionToggle(value, cb.checked);
            });
            
            container.appendChild(label);
        }
        return container;
    }

    #onOptionToggle(value, isChecked) {
        if (isChecked) {
            this.#selectedValues.add(value);
        } else {
            this.#selectedValues.delete(value);
        }
        this.#syncValueAttribute();
        this.#updateButtonText();
        
        const options = this.#optionsBox?.querySelectorAll('.option');
        options?.forEach(opt => {
            const cb = opt.querySelector('input');
            if (cb && cb.value === value) {
                if (isChecked) opt.classList.add('selected');
                else opt.classList.remove('selected');
            }
        });
    }

    #syncValueAttribute() {
        const valueStr = Array.from(this.#selectedValues).join(',');
        if (valueStr) this.setAttribute('value', valueStr);
        else this.removeAttribute('value');
        this.value = valueStr;
        this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: valueStr } }));
    }

    #updateButtonText() {
        if (!this.#selectButton) {
            return
        };
        const count = this.#selectedValues.size;
        if (count === 0) {
            this.#selectButton.textContent = this.getAttribute('placeholder') || 'Select options';
        } else if (count === 1) {
            const selectedOpt = this.#optionsData.find(opt => this.#selectedValues.has(opt.value));
            this.#selectButton.textContent = selectedOpt ? selectedOpt.text : '1 selected';
        } else {
            this.#selectButton.textContent = this.#optionsData.filter(opt => this.#selectedValues.has(opt.value)).reduce((acc, opt) => {
               return acc + `${ opt.text}; `
            }, '');
        }
    }

    #openPopup() {
        if (this.#isOpen) {
            return
        };
        this.#isOpen = true;
        this.#selectPopup.classList.add("open");
        this.#addOutsideClickListener();
        if (this.#selectPopupSearch) {
            setTimeout(() => this.#selectPopupSearch.focus(), 10);
        }
    }

    #closePopup() {
        if (!this.#isOpen) return;
        this.#isOpen = false;
        this.#selectPopup.classList.remove("open");
        this.#removeOutsideClickListener();
        if (this.#selectPopupSearch) {
            this.#selectPopupSearch.value = '';
            this.#renderOptions();
        }
    }

    #addOutsideClickListener() {
        if (this.#outsideClickHandler){ 
            return
        };
        this.#outsideClickHandler = (e) => {
            if (!this.contains(e.target) && !this.#selectPopup.contains(e.target)) {
                this.#closePopup();
            }
        };
        document.addEventListener('click', this.#outsideClickHandler);
    }

    #removeOutsideClickListener() {
        if (this.#outsideClickHandler) {
            document.removeEventListener('click', this.#outsideClickHandler);
            this.#outsideClickHandler = null;
        }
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
                    max-height: var(--max-height, 200px);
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
                <slot name="search">
                    <input placeholder="Search..." class="select-popup-search" />
                </slot>
                <div class="select-popup-options"></div>
            </div>
        `;

        this.#shadow.append(template.content.cloneNode(true));
        this.#selectButton = this.#shadow.querySelector(".select-button");
        this.#selectPopup = this.#shadow.querySelector(".select-popup");
        this.#selectPopupSearch = this.#shadow.querySelector(".select-popup-search");
        this.#optionsBox = this.#shadow.querySelector(".select-popup-options");

        if (this.#selectPopupSearch) {
            this.#selectPopupSearch.addEventListener('input', () => {
                this.#renderOptions();
            });
            this.#selectPopupSearch.addEventListener('click', (e) => e.stopPropagation());
        }
    }
}
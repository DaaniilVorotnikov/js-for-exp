class MySelect extends HTMLElement {
    static {
        const componentName = document.currentScript?.dataset.name;
        if (!customElements.get(componentName)) {
            customElements.define(componentName, this);
            console.log(`Компонент "${componentName}" зарегистрирован`);
        }
    }

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host { display: block; border: 1px solid #ccc; padding: 1rem; }
                select { width: 100%; }
            </style>
            <label>Выберите опцию:</label>
            <select>
                <option>Один</option>
                <option>Два</option>
                <option>Три</option>
            </select>
        `;
    }
}


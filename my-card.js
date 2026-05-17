class MyCard extends HTMLElement {
  static observedAttributes = ['header', 'subheader'];
  static {
        const componentName = document.currentScript?.dataset.name;
        if (!customElements.get(componentName)) {
            customElements.define(componentName, this);
            console.log(`Компонент "${componentName}" зарегистрирован`);
        }
    }

  #shadow;
  #headerElement;
  #subHeaderElement;

  // get subHeaderElement() {
  //   return this.#subHeaderElement
  // }

  // set subHeaderElement(val) { 
  //   this.#subHeaderElement = val
  //   this.#shadow.getElementById("subHeader").textContent = val;
  // }

  

  constructor() {
    super();
    this.#shadow = this.attachShadow({ mode: 'open' });
    this.#render();
    this.#headerElement = this.#shadow.getElementById('header');
    this.#subHeaderElement = this.#shadow.getElementById('subheader');
    // this.#updateFallbackContent();
  }

  #render() {
    this.#shadow.innerHTML = `
      <style>
        :host {
          display: block;
          contain: content;
        }
        .card {
          background: white;
          border-radius: 1rem;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          overflow: hidden;
          font-family: inherit;
          transition: box-shadow 0.2s;
        }
        .card:hover {
          box-shadow: 0 8px 20px rgba(0,0,0,0.12);
        }
        .card-header {
          border-bottom: 1px solid #eee;
        }
        .default-header {
          padding: 1rem 1.25rem 0.75rem;
        }
        .default-header h2 {
          margin: 0 0 0.25rem;
          font-size: 1.5rem;
          font-weight: 600;
        }
        .default-header .subheader {
          margin: 0;
          color: #6c757d;
          font-size: 0.9rem;
        }
        .card-content {
          padding: 1.25rem;
        }
        .card-footer {
          border-top: 1px solid #eee;
          padding: 1rem 1.25rem;
          background: #fafafa;
        }
        ::slotted([slot="header"]) {
          display: block;
        }
        ::slotted([slot="footer"]) {
          display: flex;
          gap: 0.5rem;
          justify-content: flex-end;
        }
      </style>
      <div class="card">
        <div class="card-header">
          <slot name="header">
            <div class="default-header">
              <h2 id="header">${this.getAttribute('header')}</h2>
              <h4 id="subheader">${this.getAttribute('subheader')}</h4>
            </div>
          </slot>
        </div>
        <div class="card-content">
          <slot name="body"></slot>
        </div>
        <div class="card-footer">
          <slot name="footer">
            <span style="color:#6c757d; font-style:italic;">Нет дополнительной информации</span>
          </slot>
        </div>
      </div>
    `;
  }

  // #updateFallbackContent() {
  //   if (this.#headerElement) {
  //     const headerText = this.getAttribute('header') || 'Заголовок по умолчанию';
  //     this.#headerElement.textContent = headerText;
  //   } 

  //   if (this.#subHeaderElement) {
  //     const subHeaderText = this.getAttribute('subheader') || 'Подзаголовок по умолчанию';
  //     this.#subHeaderElement.textContent = subHeaderText;
  //   } 
  // }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'header' || name === 'subheader') {
      this.#render();
      // #updateFallbackContent()
    }
  }
}
/**
 * MultiSelectDropdown - Custom multi-select dropdown component
 *
 * Features:
 * - Replaces native HTML multi-select with custom UI
 * - Shows selected items as removable chips
 * - Dropdown with checkboxes for clear multi-selection
 * - Built-in search functionality
 * - Keyboard navigation and accessibility
 * - Mobile-friendly touch interactions
 * - Backward compatibility with existing filter code
 */

class MultiSelectDropdown {
    constructor(element, options = {}) {
        this.element = element;
        this.options = options;
        this.items = options.items || [];
        this.selectedValues = [];
        this.isOpen = false;
        this.isSearchable = options.searchable !== false;
        this.label = options.label || 'Select items';
        this.searchTerm = '';

        // Create event dispatcher for compatibility
        this.eventTarget = document.createElement('div');

        this.init();
    }

    init() {
        // Clear existing content safely
        while (this.element.firstChild) {
            this.element.removeChild(this.element.firstChild);
        }

        // Add CSS class for styling
        this.element.classList.add('multiselect-dropdown');

        // Create DOM structure
        this.createStructure();

        // Bind events
        this.bindEvents();

        // Populate options
        this.updateOptions();
    }

    createStructure() {
        // Create trigger button
        this.trigger = document.createElement('button');
        this.trigger.className = 'multiselect-trigger';
        this.trigger.type = 'button';
        this.trigger.setAttribute('aria-haspopup', 'listbox');
        this.trigger.setAttribute('aria-expanded', 'false');

        const labelSpan = document.createElement('span');
        labelSpan.className = 'multiselect-label';
        labelSpan.textContent = this.label;

        this.countBadge = document.createElement('span');
        this.countBadge.className = 'multiselect-count hidden';
        this.countBadge.textContent = '0';

        this.arrow = document.createElement('span');
        this.arrow.className = 'multiselect-arrow';
        this.arrow.textContent = '▼';

        this.trigger.appendChild(labelSpan);
        this.trigger.appendChild(this.countBadge);
        this.trigger.appendChild(this.arrow);

        // Create panel
        this.panel = document.createElement('div');
        this.panel.className = 'multiselect-panel hidden';
        this.panel.setAttribute('role', 'listbox');
        this.panel.setAttribute('aria-multiselectable', 'true');

        // Create search if enabled
        if (this.isSearchable) {
            const searchDiv = document.createElement('div');
            searchDiv.className = 'multiselect-search';

            this.searchInput = document.createElement('input');
            this.searchInput.type = 'text';
            this.searchInput.placeholder = 'Search...';
            this.searchInput.setAttribute('aria-label', 'Search options');

            searchDiv.appendChild(this.searchInput);
            this.panel.appendChild(searchDiv);
        }

        // Create options container
        this.optionsContainer = document.createElement('div');
        this.optionsContainer.className = 'multiselect-options';
        this.panel.appendChild(this.optionsContainer);

        // Create actions
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'multiselect-actions';

        this.clearButton = document.createElement('button');
        this.clearButton.type = 'button';
        this.clearButton.className = 'multiselect-clear';
        this.clearButton.textContent = 'Clear All';

        actionsDiv.appendChild(this.clearButton);
        this.panel.appendChild(actionsDiv);

        // Create chips container
        this.chipsContainer = document.createElement('div');
        this.chipsContainer.className = 'multiselect-chips';

        // Append all to element
        this.element.appendChild(this.trigger);
        this.element.appendChild(this.panel);
        this.element.appendChild(this.chipsContainer);
    }

    bindEvents() {
        // Toggle dropdown
        this.trigger.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggle();
        });

        // Clear all selections
        this.clearButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.clearAll();
        });

        // Search functionality
        if (this.searchInput) {
            this.searchInput.addEventListener('input', (e) => {
                this.searchTerm = e.target.value.toLowerCase();
                this.updateOptions();
            });
        }

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!this.element.contains(e.target)) {
                this.close();
            }
        });

        // Keyboard navigation
        this.element.addEventListener('keydown', (e) => {
            this.handleKeydown(e);
        });

        // Prevent panel from closing when clicking inside
        this.panel.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    handleKeydown(e) {
        switch (e.key) {
            case 'Escape':
                this.close();
                this.trigger.focus();
                break;
            case 'Enter':
            case ' ':
                if (e.target === this.trigger) {
                    e.preventDefault();
                    this.toggle();
                }
                break;
        }
    }

    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }

    open() {
        this.isOpen = true;
        this.panel.classList.remove('hidden');
        this.trigger.classList.add('active');
        this.trigger.setAttribute('aria-expanded', 'true');
        this.arrow.textContent = '▲';

        // Focus search input if available
        if (this.searchInput) {
            setTimeout(() => this.searchInput.focus(), 100);
        }

        // Position panel for mobile
        this.positionPanel();
    }

    close() {
        this.isOpen = false;
        this.panel.classList.add('hidden');
        this.trigger.classList.remove('active');
        this.trigger.setAttribute('aria-expanded', 'false');
        this.arrow.textContent = '▼';

        // Clear search
        if (this.searchInput) {
            this.searchInput.value = '';
            this.searchTerm = '';
            this.updateOptions();
        }
    }

    positionPanel() {
        // On mobile, use fixed positioning for better UX
        if (window.innerWidth <= 768) {
            this.panel.style.position = 'fixed';
            this.panel.style.top = '50%';
            this.panel.style.left = '50%';
            this.panel.style.transform = 'translate(-50%, -50%)';
            this.panel.style.width = '90vw';
            this.panel.style.maxWidth = '400px';
        } else {
            // Reset to absolute positioning for desktop
            this.panel.style.position = '';
            this.panel.style.top = '';
            this.panel.style.left = '';
            this.panel.style.transform = '';
            this.panel.style.width = '';
            this.panel.style.maxWidth = '';
        }
    }

    updateOptions() {
        const filteredItems = this.items.filter(item =>
            !this.searchTerm ||
            item.label.toLowerCase().includes(this.searchTerm) ||
            item.value.toLowerCase().includes(this.searchTerm)
        );

        // Clear existing options safely
        while (this.optionsContainer.firstChild) {
            this.optionsContainer.removeChild(this.optionsContainer.firstChild);
        }

        filteredItems.forEach(item => {
            const label = document.createElement('label');
            label.className = 'multiselect-option';
            label.setAttribute('role', 'option');
            label.setAttribute('aria-selected', this.selectedValues.includes(item.value));

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.value = item.value;
            checkbox.checked = this.selectedValues.includes(item.value);
            checkbox.dataset.label = item.label;

            const textSpan = document.createElement('span');
            textSpan.className = 'multiselect-option-label';
            textSpan.textContent = item.label;

            label.appendChild(checkbox);
            label.appendChild(textSpan);

            if (item.count) {
                const countSpan = document.createElement('span');
                countSpan.className = 'multiselect-option-count';
                countSpan.textContent = `(${item.count.toLocaleString()})`;
                label.appendChild(countSpan);
            }

            // Bind checkbox event
            checkbox.addEventListener('change', (e) => {
                this.handleSelection(e.target.value, e.target.dataset.label, e.target.checked);
            });

            this.optionsContainer.appendChild(label);
        });

        // Show/hide clear button
        this.clearButton.style.display = this.selectedValues.length > 0 ? 'block' : 'none';
    }

    handleSelection(value, label, isSelected) {
        if (isSelected) {
            if (!this.selectedValues.includes(value)) {
                this.selectedValues.push(value);
            }
        } else {
            this.selectedValues = this.selectedValues.filter(v => v !== value);
        }

        this.updateChips();
        this.updateCount();
        this.fireChangeEvent();
    }

    updateChips() {
        // Clear existing chips safely
        while (this.chipsContainer.firstChild) {
            this.chipsContainer.removeChild(this.chipsContainer.firstChild);
        }

        this.selectedValues.forEach(value => {
            const item = this.items.find(item => item.value === value);
            const label = item ? item.label : value;

            const chip = document.createElement('div');
            chip.className = 'multiselect-chip';
            chip.dataset.value = value;

            const textSpan = document.createElement('span');
            textSpan.className = 'multiselect-chip-text';
            textSpan.title = label;
            textSpan.textContent = label;

            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.className = 'multiselect-chip-remove';
            removeButton.setAttribute('aria-label', `Remove ${label}`);
            removeButton.textContent = '×';

            // Bind removal event
            removeButton.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeSelection(value);
            });

            chip.appendChild(textSpan);
            chip.appendChild(removeButton);
            this.chipsContainer.appendChild(chip);
        });
    }

    updateCount() {
        const count = this.selectedValues.length;

        if (count > 0) {
            this.countBadge.textContent = count.toString();
            this.countBadge.classList.remove('hidden');
        } else {
            this.countBadge.classList.add('hidden');
        }
    }

    removeSelection(value) {
        this.selectedValues = this.selectedValues.filter(v => v !== value);

        // Update checkbox state
        const checkbox = this.optionsContainer.querySelector(`input[value="${value}"]`);
        if (checkbox) {
            checkbox.checked = false;
        }

        this.updateChips();
        this.updateCount();
        this.fireChangeEvent();
    }

    clearAll() {
        this.selectedValues = [];

        // Update all checkboxes
        this.optionsContainer.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });

        this.updateChips();
        this.updateCount();
        this.fireChangeEvent();
    }

    fireChangeEvent() {
        // Create and dispatch change event for backward compatibility
        const event = new CustomEvent('change', {
            detail: {
                selectedValues: this.selectedValues,
                selectedOptions: this.selectedOptions
            },
            bubbles: true
        });

        this.element.dispatchEvent(event);
        this.eventTarget.dispatchEvent(event);
    }

    // Public API methods

    setItems(items) {
        this.items = items;
        this.updateOptions();
    }

    getSelectedValues() {
        return [...this.selectedValues];
    }

    setSelectedValues(values) {
        this.selectedValues = [...values];
        this.updateOptions();
        this.updateChips();
        this.updateCount();
    }

    // Backward compatibility with native select element
    get selectedOptions() {
        return this.selectedValues.map(value => ({
            value: value,
            text: this.items.find(item => item.value === value)?.label || value
        }));
    }

    // Event listener management for backward compatibility
    addEventListener(type, listener, options) {
        this.eventTarget.addEventListener(type, listener, options);
    }

    removeEventListener(type, listener, options) {
        this.eventTarget.removeEventListener(type, listener, options);
    }

    // Utility methods

    destroy() {
        while (this.element.firstChild) {
            this.element.removeChild(this.element.firstChild);
        }
        this.element.classList.remove('multiselect-dropdown');
    }

    disable() {
        this.trigger.disabled = true;
        this.trigger.classList.add('disabled');
    }

    enable() {
        this.trigger.disabled = false;
        this.trigger.classList.remove('disabled');
    }
}

// Export for use in other modules
window.MultiSelectDropdown = MultiSelectDropdown;
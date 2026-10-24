const STORAGE_KEY = 'data';
let companyLogoBase64 = '';
let editingId = null;
let editItemCounter = 0;

function getData() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { transactions: [], settings: {} };
    try { return JSON.parse(raw); } catch { return { transactions: [], settings: {} }; }
}

function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function handleLogo(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
        companyLogoBase64 = ev.target.result;
        showLogoPreview(companyLogoBase64);
    };
    reader.readAsDataURL(file);
}

function showLogoPreview(src) {
    const preview = document.getElementById('logoPreview');
    const img = document.getElementById('logoPreviewImg');
    if (src) {
        img.src = src;
        preview.classList.remove('d-none');
    } else {
        preview.classList.add('d-none');
        img.src = '';
    }
}

function removeLogo() {
    companyLogoBase64 = '';
    document.getElementById('companyLogo').value = '';
    showLogoPreview('');
}

function addItem() {
    const container = document.getElementById('itemsContainer');
    const idx = container.children.length;
    const div = document.createElement('div');
    div.className = 'row g-2 mb-2 align-items-end item-row';
    div.innerHTML = `
        <div class="col-md-4">
            <input type="text" class="form-control form-control-sm" placeholder="Deskripsi" name="desc_${idx}" required>
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control form-control-sm" placeholder="Qty" name="qty_${idx}" min="1" value="1" oninput="calculateTotals()">
        </div>
        <div class="col-md-3">
            <input type="number" class="form-control form-control-sm" placeholder="Harga Satuan" name="price_${idx}" min="0" oninput="calculateTotals()">
        </div>
        <div class="col-md-2">
            <input type="text" class="form-control form-control-sm" placeholder="Subtotal" name="subtotal_${idx}" readonly>
        </div>
        <div class="col-md-1">
            <button type="button" class="btn btn-outline-danger btn-sm w-100" onclick="this.closest('.item-row').remove(); calculateTotals();">✕</button>
        </div>
    `;
    container.appendChild(div);
    calculateTotals();
}

function calculateTotals() {
    const container = document.getElementById('itemsContainer');
    let subtotal = 0;
    container.querySelectorAll('.item-row').forEach(row => {
        const inputs = row.querySelectorAll('input');
        const qty = parseFloat(inputs[1].value) || 0;
        const price = parseFloat(inputs[2].value) || 0;
        const sub = qty * price;
        inputs[3].value = sub ? formatRupiah(sub) : '';
        subtotal += sub;
    });
    const taxRate = parseFloat(document.getElementById('taxRate').value) || 0;
    const discount = parseFloat(document.getElementById('discount').value) || 0;
    const tax = subtotal * taxRate / 100;
    const total = subtotal + tax - discount;
}

function formatRupiah(n) {
    return 'Rp ' + n.toLocaleString('id-ID');
}

function getFormItems(containerId) {
    const container = document.getElementById(containerId);
    const items = [];
    container.querySelectorAll('.item-row').forEach(row => {
        const inputs = row.querySelectorAll('input');
        items.push({
            description: inputs[0].value,
            qty: parseFloat(inputs[1].value) || 0,
            price: parseFloat(inputs[2].value) || 0
        });
    });
    return items;
}

document.getElementById('invoiceForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const data = getData();
    const invoice = {
        id: editingId || generateId(),
        company: {
            name: document.getElementById('companyName').value,
            address: document.getElementById('companyAddress').value,
            phone: document.getElementById('companyPhone').value,
            email: document.getElementById('companyEmail').value,
            logo: companyLogoBase64 || (editingId ? (data.transactions.find(t => t.id === editingId)?.company?.logo || '') : '')
        },
        client: {
            name: document.getElementById('clientName').value,
            address: document.getElementById('clientAddress').value,
            phone: document.getElementById('clientPhone').value,
            email: document.getElementById('clientEmail').value
        },
        invoiceNumber: document.getElementById('invoiceNumber').value,
        date: document.getElementById('invoiceDate').value,
        dueDate: document.getElementById('dueDate').value,
        items: getFormItems('itemsContainer'),
        taxRate: parseFloat(document.getElementById('taxRate').value) || 0,
        discount: parseFloat(document.getElementById('discount').value) || 0,
        notes: document.getElementById('notes').value,
        createdAt: editingId ? (data.transactions.find(t => t.id === editingId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (editingId) {
        const idx = data.transactions.findIndex(t => t.id === editingId);
        if (idx !== -1) data.transactions[idx] = invoice;
        editingId = null;
    } else {
        data.transactions.unshift(invoice);
    }

    saveData(data);
    resetForm();
    renderList();
    alert('Invoice berhasil disimpan!');
});

function renderList() {
    const data = getData();
    const list = document.getElementById('transactionList');
    const summaryTotal = document.getElementById('summaryTotal');
    const totalCount = document.getElementById('totalCount');

    if (data.transactions.length === 0) {
        list.innerHTML = '<div class="text-center text-muted py-5"><i class="bi bi-inbox" style="font-size:2rem;"></i><p class="mt-2 mb-0 small">Belum ada invoice</p></div>';
        summaryTotal.textContent = 'Rp 0';
        totalCount.textContent = '0';
        return;
    }

    let grandTotal = 0;
    list.innerHTML = data.transactions.map(inv => {
        const subtotal = inv.items.reduce((s, i) => s + (i.qty * i.price), 0);
        const tax = subtotal * (inv.taxRate || 0) / 100;
        const total = subtotal + tax - (inv.discount || 0);
        grandTotal += total;
        return `
            <div class="list-group-item list-group-item-action">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${inv.invoiceNumber}</h6>
                        <small class="text-muted">${inv.date}</small><br>
                        <small>${inv.client.name}</small><br>
                        <small class="fw-bold text-success">${formatRupiah(total)}</small>
                    </div>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="editInvoice('${inv.id}')" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-outline-success" onclick="printInvoice('${inv.id}')" title="Cetak"><i class="bi bi-printer"></i></button>
                        <button class="btn btn-outline-danger" onclick="deleteInvoice('${inv.id}')" title="Hapus"><i class="bi bi-trash"></i></button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    summaryTotal.textContent = formatRupiah(grandTotal);
    totalCount.textContent = data.transactions.length;
}

function deleteInvoice(id) {
    if (!confirm('Yakin hapus invoice ini?')) return;
    const data = getData();
    data.transactions = data.transactions.filter(t => t.id !== id);
    saveData(data);
    renderList();
}

function clearAllData() {
    if (!confirm('Yakin hapus SEMUA data? Ini tidak bisa dibatalkan!')) return;
    localStorage.removeItem(STORAGE_KEY);
    renderList();
    resetForm();
}

function resetForm() {
    document.getElementById('clientName').value = '';
    document.getElementById('clientAddress').value = '';
    document.getElementById('clientPhone').value = '';
    document.getElementById('clientEmail').value = '';
    document.getElementById('notes').value = '';
    document.getElementById('taxRate').value = 11;
    document.getElementById('discount').value = 0;
    document.getElementById('itemsContainer').innerHTML = '';
    document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];
    editingId = null;
    // auto invoice number
    const data = getData();
    if (data.transactions.length > 0) {
        const nums = data.transactions.map(t => {
            const m = t.invoiceNumber.match(/(\d+)$/);
            return m ? parseInt(m[1]) : 0;
        });
        const max = Math.max(...nums);
        const prefix = data.transactions[0].invoiceNumber.replace(/\d+$/, '');
        document.getElementById('invoiceNumber').value = prefix + String(max + 1).padStart(3, '0');
    } else {
        const now = new Date();
        document.getElementById('invoiceNumber').value = 'INV-' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + '-001';
    }
    addItem();
}

function resetAllForm() {
    document.getElementById('companyForm').reset();
    document.getElementById('invoiceForm').reset();
    document.getElementById('itemsContainer').innerHTML = '';
    document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];
    companyLogoBase64 = '';
    editingId = null;
    showLogoPreview('');
    const now = new Date();
    document.getElementById('invoiceNumber').value = 'INV-' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + '-001';
    addItem();
}

function editInvoice(id) {
    const data = getData();
    const inv = data.transactions.find(t => t.id === id);
    if (!inv) return;
    editingId = id;

    document.getElementById('companyName').value = inv.company.name || '';
    document.getElementById('companyAddress').value = inv.company.address || '';
    document.getElementById('companyPhone').value = inv.company.phone || '';
    document.getElementById('companyEmail').value = inv.company.email || '';
    companyLogoBase64 = inv.company.logo || '';
    showLogoPreview(companyLogoBase64);

    // Open company accordion
    const collapse = document.getElementById('companyCollapse');
    if (!collapse.classList.contains('show')) {
        new bootstrap.Collapse(collapse, { toggle: true });
    }

    document.getElementById('clientName').value = inv.client.name || '';
    document.getElementById('clientAddress').value = inv.client.address || '';
    document.getElementById('clientPhone').value = inv.client.phone || '';
    document.getElementById('clientEmail').value = inv.client.email || '';
    document.getElementById('invoiceNumber').value = inv.invoiceNumber || '';
    document.getElementById('invoiceDate').value = inv.date || '';
    document.getElementById('dueDate').value = inv.dueDate || '';
    document.getElementById('taxRate').value = inv.taxRate || 11;
    document.getElementById('discount').value = inv.discount || 0;
    document.getElementById('notes').value = inv.notes || '';

    const container = document.getElementById('itemsContainer');
    container.innerHTML = '';
    inv.items.forEach((item, i) => {
        addItem();
        const row = container.children[i];
        const inputs = row.querySelectorAll('input');
        inputs[0].value = item.description;
        inputs[1].value = item.qty;
        inputs[2].value = item.price;
    });
    calculateTotals();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function previewAndPrint() {
    const data = getData();
    const logo = companyLogoBase64 || (editingId ? (data.transactions.find(t => t.id === editingId)?.company?.logo || '') : '');
    const inv = {
        id: editingId || '',
        company: {
            name: document.getElementById('companyName').value,
            address: document.getElementById('companyAddress').value,
            phone: document.getElementById('companyPhone').value,
            email: document.getElementById('companyEmail').value,
            logo: logo
        },
        client: {
            name: document.getElementById('clientName').value,
            address: document.getElementById('clientAddress').value,
            phone: document.getElementById('clientPhone').value,
            email: document.getElementById('clientEmail').value
        },
        invoiceNumber: document.getElementById('invoiceNumber').value,
        date: document.getElementById('invoiceDate').value,
        dueDate: document.getElementById('dueDate').value,
        items: getFormItems('itemsContainer'),
        taxRate: parseFloat(document.getElementById('taxRate').value) || 0,
        discount: parseFloat(document.getElementById('discount').value) || 0,
        notes: document.getElementById('notes').value
    };

    try {
        sessionStorage.setItem('print_invoice_data', JSON.stringify(inv));
    } catch (e) {
        console.warn('Could not store in sessionStorage', e);
    }

    const params = new URLSearchParams();
    params.set('data', JSON.stringify(inv));
    window.open('print.html?' + params.toString(), '_blank', 'width=900,height=950');
}

function printInvoice(id) {
    const data = getData();
    const inv = data.transactions.find(t => t.id === id);
    if (!inv) return;

    try {
        sessionStorage.setItem('print_invoice_data', JSON.stringify(inv));
    } catch (e) {
        console.warn('Could not store in sessionStorage', e);
    }

    const params = new URLSearchParams();
    params.set('data', JSON.stringify(inv));
    window.open('print.html?' + params.toString(), '_blank', 'width=900,height=950');
}

function exportData() {
    const data = getData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
        try {
            const imported = JSON.parse(ev.target.result);
            if (!imported.transactions) throw new Error('Format tidak valid');
            if (!confirm(`Import ${imported.transactions.length} invoice? Data lama akan diganti.`)) return;
            saveData(imported);
            renderList();
            alert('Import berhasil!');
        } catch (err) {
            alert('Gagal import: ' + err.message);
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

// Init
document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];
addItem();
renderList();

// Load last used company info
(function loadLastCompany() {
    const data = getData();
    if (data.transactions.length > 0) {
        const last = data.transactions[0].company;
        if (last) {
            document.getElementById('companyName').value = last.name || '';
            document.getElementById('companyAddress').value = last.address || '';
            document.getElementById('companyPhone').value = last.phone || '';
            document.getElementById('companyEmail').value = last.email || '';
            companyLogoBase64 = last.logo || '';
            showLogoPreview(companyLogoBase64);
        }
    }
    // Auto increment invoice number
    if (data.transactions.length > 0) {
        const nums = data.transactions.map(t => {
            const m = t.invoiceNumber.match(/(\d+)$/);
            return m ? parseInt(m[1]) : 0;
        });
        const max = Math.max(...nums);
        const prefix = data.transactions[0].invoiceNumber.replace(/\d+$/, '');
        document.getElementById('invoiceNumber').value = prefix + String(max + 1).padStart(3, '0');
    } else {
        const now = new Date();
        document.getElementById('invoiceNumber').value = 'INV-' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + '-001';
    }
})();

// Register Service Worker (skip if ?debug=1)
if ('serviceWorker' in navigator && !location.search.includes('debug=1')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
}


const STORAGE_KEY = "medicare_billing_records";

function getBills() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveBills(bills) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
}

function money(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function getValue(id) {
    return document.getElementById(id)?.value.trim() || "";
}

function getAmount(id) {
    const value = Number(getValue(id));
    return Number.isFinite(value) && value >= 0 ? value : 0;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function calculateTotal() {
    const doctor = getAmount("doctorFee");
    const room = getAmount("roomCharge");
    const medicine = getAmount("medicineCharge");
    const other = getAmount("otherCharge");
    const discount = getAmount("discount");

    const subtotal = doctor + room + medicine + other;
    const total = Math.max(0, subtotal - discount);

    const subtotalElement = document.getElementById("subtotal");
    const totalElement = document.getElementById("totalAmount");

    if (subtotalElement) subtotalElement.textContent = money(subtotal);
    if (totalElement) totalElement.textContent = money(total);

    const paid = document.getElementById("paidAmount");

    if (paid) {
        paid.max = total;
    }

    updatePaymentBalance();
}

function updatePaymentBalance() {
    const total = Math.max(0, getAmount("totalValue"));
    const paid = Math.min(total, getAmount("paidAmount"));
    const balance = Math.max(0, total - paid);

    const balanceElement = document.getElementById("balanceAmount");

    if (balanceElement) {
        balanceElement.textContent = money(balance);
    }
}

function getPaymentStatus(total, paid) {
    if (paid >= total) return "Paid";
    if (paid > 0) return "Partial";
    return "Pending";
}

function generateBill(event) {
    event.preventDefault();

    const patientId = getValue("patientId");
    const patientName = getValue("patientName");

    if (!patientId || !patientName) {
        alert("Please enter patient ID and patient name.");
        return;
    }

    const doctorFee = getAmount("doctorFee");
    const roomCharge = getAmount("roomCharge");
    const medicineCharge = getAmount("medicineCharge");
    const otherCharge = getAmount("otherCharge");
    const discount = getAmount("discount");

    const subtotal = doctorFee + roomCharge +
        medicineCharge + otherCharge;

    if (discount > subtotal) {
        alert("Discount cannot exceed subtotal.");
        return;
    }

    const total = subtotal - discount;
    const paid = getAmount("paidAmount");

    if (paid > total) {
        alert("Paid amount cannot exceed total amount.");
        return;
    }

    const bills = getBills();

    const bill = {
        id: "BILL-" + Date.now(),
        patientId,
        patientName,
        patientAge: getValue("patientAge"),
        patientPhone: getValue("patientPhone"),
        doctorName: getValue("doctorName"),
        billDate: getValue("billDate") || new Date().toISOString().slice(0, 10),
        doctorFee,
        roomCharge,
        medicineCharge,
        otherCharge,
        discount,
        subtotal,
        total,
        paid,
        balance: total - paid,
        paymentMethod: getValue("paymentMethod") || "Cash",
        status: getPaymentStatus(total, paid)
    };

    bills.push(bill);
    saveBills(bills);

    sessionStorage.setItem("currentBillId", bill.id);

    alert("Bill generated successfully!");

    window.location.href = "receipt.html";
}

function renderBills(search = "") {
    const tbody = document.getElementById("billTableBody");

    if (!tbody) return;

    const keyword = search.toLowerCase();

    const bills = getBills().filter(bill =>
        [bill.id, bill.patientId, bill.patientName]
            .some(value => String(value).toLowerCase().includes(keyword))
    );

    if (!bills.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    No billing records found.
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = bills.map(bill => `
        <tr>
            <td>${escapeHTML(bill.id)}</td>
            <td>${escapeHTML(bill.patientId)}</td>
            <td>${escapeHTML(bill.patientName)}</td>
            <td>${escapeHTML(bill.billDate)}</td>
            <td>${money(bill.total)}</td>
            <td><span class="status ${bill.status.toLowerCase()}">
                ${escapeHTML(bill.status)}
            </span></td>
            <td>
                <button class="btn btn-primary"
                    onclick="viewReceipt('${escapeHTML(bill.id)}')">
                    View
                </button>
            </td>
        </tr>
    `).join("");
}

function viewReceipt(id) {
    sessionStorage.setItem("currentBillId", id);
    window.location.href = "receipt.html";
}

function renderPayments(search = "") {
    const tbody = document.getElementById("paymentTableBody");

    if (!tbody) return;

    const keyword = search.toLowerCase();

    const bills = getBills().filter(bill =>
        [bill.id, bill.patientId, bill.patientName, bill.status]
            .some(value => String(value).toLowerCase().includes(keyword))
    );

    tbody.innerHTML = bills.length ? bills.map(bill => `
        <tr>
            <td>${escapeHTML(bill.id)}</td>
            <td>${escapeHTML(bill.patientName)}</td>
            <td>${money(bill.total)}</td>
            <td>${money(bill.paid)}</td>
            <td>${money(bill.balance)}</td>
            <td>
                <span class="status ${bill.status.toLowerCase()}">
                    ${escapeHTML(bill.status)}
                </span>
            </td>
        </tr>
    `).join("") : `
        <tr><td colspan="6" class="empty-state">
            No payment records found.
        </td></tr>`;
}

function renderReceipt() {
    const container = document.getElementById("receiptContent");

    if (!container) return;

    const id = sessionStorage.getItem("currentBillId");
    const bill = getBills().find(item => item.id === id);

    if (!bill) {
        container.innerHTML = `
            <div class="empty-state">
                Bill not found. Please generate a bill first.
            </div>`;
        return;
    }

    const rows = [
        ["Doctor consultation", bill.doctorFee],
        ["Room charges", bill.roomCharge],
        ["Medicine charges", bill.medicineCharge],
        ["Other charges", bill.otherCharge],
        ["Discount", -bill.discount]
    ];

    container.innerHTML = `
        <div class="receipt">
            <div class="receipt-header">
                <h1>✚ MediCare Hospital</h1>
                <p>Hospital Billing & Payment Receipt</p>
                <p>Official Patient Invoice</p>
            </div>

            <div class="receipt-details">
                <div>
                    <strong>Patient Information</strong><br>
                    Name: ${escapeHTML(bill.patientName)}<br>
                    Patient ID: ${escapeHTML(bill.patientId)}<br>
                    Age: ${escapeHTML(bill.patientAge || "N/A")}<br>
                    Phone: ${escapeHTML(bill.patientPhone || "N/A")}
                </div>
                <div>
                    <strong>Bill Information</strong><br>
                    Bill ID: ${escapeHTML(bill.id)}<br>
                    Date: ${escapeHTML(bill.billDate)}<br>
                    Doctor: ${escapeHTML(bill.doctorName || "N/A")}<br>
                    Payment: ${escapeHTML(bill.paymentMethod)}
                </div>
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr><th>Description</th><th>Amount</th></tr>
                    </thead>
                    <tbody>
                        ${rows.map(row => `
                            <tr>
                                <td>${row[0]}</td>
                                <td>${money(row[1])}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>

            <div class="bill-total">
                <div class="total-row">
                    <span>Subtotal</span>
                    <strong>${money(bill.subtotal)}</strong>
                </div>
                <div class="total-row total-final">
                    <span>Total Amount</span>
                    <span>${money(bill.total)}</span>
                </div>
                <div class="total-row">
                    <span>Amount Paid</span>
                    <strong>${money(bill.paid)}</strong>
                </div>
                <div class="total-row">
                    <span>Balance Due</span>
                    <strong>${money(bill.balance)}</strong>
                </div>
                <div class="total-row">
                    <span>Payment Status</span>
                    <strong>${escapeHTML(bill.status)}</strong>
                </div>
            </div>

            <p style="text-align:center;margin-top:25px;font-size:12px">
                Thank you for choosing MediCare Hospital.
            </p>
        </div>
    `;
}

function updateDashboard() {
    const bills = getBills();

    const totalRevenue = bills.reduce((sum, bill) => sum + bill.total, 0);
    const paid = bills.reduce((sum, bill) => sum + bill.paid, 0);
    const pending = bills.reduce((sum, bill) => sum + bill.balance, 0);

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    setText("totalBills", bills.length);
    setText("totalRevenue", money(totalRevenue));
    setText("paidAmountDashboard", money(paid));
    setText("pendingAmount", money(pending));

    const recent = document.getElementById("recentBills");

    if (recent) {
        recent.innerHTML = bills.slice(-5).reverse().map(bill => `
            <tr>
                <td>${escapeHTML(bill.id)}</td>
                <td>${escapeHTML(bill.patientName)}</td>
                <td>${money(bill.total)}</td>
                <td>${escapeHTML(bill.status)}</td>
            </tr>
        `).join("") || `
            <tr><td colspan="4" class="empty-state">
                No bills generated yet.
            </td></tr>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(
        "#doctorFee, #roomCharge, #medicineCharge, #otherCharge, #discount"
    ).forEach(input => {
        input.addEventListener("input", calculateTotal);
    });

    const paidInput = document.getElementById("paidAmount");

    if (paidInput) {
        paidInput.addEventListener("input", updatePaymentBalance);
    }

    document.getElementById("billingForm")
        ?.addEventListener("submit", generateBill);

    document.getElementById("billSearch")
        ?.addEventListener("input", event => renderBills(event.target.value));

    document.getElementById("paymentSearch")
        ?.addEventListener("input", event => renderPayments(event.target.value));

    calculateTotal();
    renderBills();
    renderPayments();
    renderReceipt();
    updateDashboard();
});

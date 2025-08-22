document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-candidato");
    const estado = document.getElementById("estado");
    form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append("nombre", document.getElementById("nombre").value.trim());
    fd.append("email", document.getElementById("email").value.trim());
    fd.append("cargo", document.getElementById("cargo").value.trim());
    fd.append("mensaje", document.getElementById("mensaje").value.trim());

    const file = document.getElementById("foto").files[0];
    if (file) fd.append("foto", file);

    try {
        const res = await fetch("/postular", { method: "POST", body: fd });
        const data = await res.json();
        if (res.ok) {
        estado.textContent = "✅ " + (data.message || "Registrado");
        form.reset();
    } else {
        estado.textContent = "⚠️ " + (data.error || "Error");
    }
    } catch (err) {
        console.error(err);
        estado.textContent = "Error conexión";
    }
});
});

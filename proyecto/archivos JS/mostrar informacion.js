async function cargarCandidatos() {
    try {
        const res = await fetch("/candidatos");
        if (!res.ok) {
            throw new Error("No se pudo obtener la lista de candidatos");
        }

        const candidatos = await res.json();
        const contenedor = document.getElementById("block-level");

        contenedor.innerHTML = "";

        if (candidatos.length === 0) {
            contenedor.innerHTML = "<p>No hay candidatos registrados aún.</p>";
            return;
        }

        candidatos.forEach(c => {
            if (window.location.pathname.includes("personero.html") && c.cargo === "personero") {
                contenedor.innerHTML += `
                    <div class="candidato">
                        <h3>${c.nombre}</h3>
                        <p><b>Email:</b> ${c.email}</p>
                        <p><b>Propuestas:</b> ${c.propuestas}</p>
                        ${c.foto ? `<img src="${c.foto}" width="120"/>` : ""}
                    </div>
                `;
            }

            if (window.location.pathname.includes("contralor.html") && c.cargo === "contralor") {
                contenedor.innerHTML += `
                    <div class="candidato">
                        <h3>${c.nombre}</h3>
                        <p><b>Email:</b> ${c.email}</p>
                        <p><b>Propuestas:</b> ${c.propuestas}</p>
                        ${c.foto ? `<img src="${c.foto}" width="120"/>` : ""}
                    </div>
                `;
            }
        });
    } catch (error) {
        console.error("Error al cargar candidatos:", error);
        const contenedor = document.getElementById("listaCandidatos");
        if (contenedor) {
            contenedor.innerHTML = "<p>Error al cargar los candidatos</p>";
        }
    }
}

document.addEventListener("DOMContentLoaded", cargarCandidatos);

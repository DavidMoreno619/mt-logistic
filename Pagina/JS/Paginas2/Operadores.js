
import { navegar } from "../Core/Router.js";

const API = "http://localhost:3000/api/operadores";
const CLAVE_EDICION = "mtOperadorEditarId";

let operadores = [];

// ===================================
// FUNCIONES GENERALES
// ===================================

function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

async function peticion(url, opciones = {}) {
    let respuesta;

    try {
        respuesta = await fetch(url, {
            ...opciones,
            headers: {
                "Content-Type": "application/json",
                ...(opciones.headers || {})
            }
        });
    } catch {
        throw new Error(
            "No se pudo conectar con el backend. Comprueba que Node.js esté iniciado."
        );
    }

    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(datos.error || "Ocurrió un error en la solicitud.");
    }

    return datos;
}

function idOperador(operador) {
    return operador.id_operador;
}

function nombreOperador(operador) {
    return operador.nombre_completo || "";
}

function estadoOperador(operador) {
    return operador.estado || "Activo";
}

async function cargarDatos() {
    const respuesta = await peticion(API);

    operadores = Array.isArray(respuesta) ? respuesta : [];
}

function mostrarEstado(estado) {
    const clase = estado === "Activo"
        ? "status-available"
        : "status-maintenance";

    return `<span class="status-badge ${clase}">
        ${escapar(estado)}
    </span>`;
}

// ===================================
// LISTADO DE OPERADORES
// ===================================

export async function inicializarOperadores() {
    const tabla = document.getElementById("operatorsTableBody");
    const busqueda = document.getElementById("operatorSearch");
    const filtro = document.getElementById("operatorStatusFilter");
    const botonNuevo = document.getElementById("newOperatorButton");

    if (!tabla) return;

    tabla.innerHTML = `
        <tr>
            <td colspan="5">Cargando operadores...</td>
        </tr>
    `;

    try {
        await cargarDatos();
        mostrarOperadores();
    } catch (error) {
        tabla.innerHTML = `
            <tr>
                <td colspan="5">${escapar(error.message)}</td>
            </tr>
        `;
    }

    busqueda?.addEventListener("input", mostrarOperadores);
    filtro?.addEventListener("change", mostrarOperadores);

    botonNuevo?.addEventListener("click", () => {
        sessionStorage.removeItem(CLAVE_EDICION);
        navegar("NuevoOperador");
    });

    tabla.addEventListener("click", async evento => {
        const boton = evento.target.closest("button[data-accion]");

        if (!boton) return;

        const id = boton.dataset.id;

        if (boton.dataset.accion === "ver") {
            await verOperador(id);
        }

        if (boton.dataset.accion === "editar") {
            sessionStorage.setItem(CLAVE_EDICION, id);
            navegar("NuevoOperador");
        }

        if (boton.dataset.accion === "eliminar") {
            await eliminarOperador(id);
        }
    });
}

// ===================================
// MOSTRAR OPERADORES EN TABLA
// ===================================

function mostrarOperadores() {
    const tabla = document.getElementById("operatorsTableBody");
    const busqueda = document.getElementById("operatorSearch");
    const filtro = document.getElementById("operatorStatusFilter");

    if (!tabla) return;

    const texto = (busqueda?.value || "").trim().toLowerCase();
    const estado = filtro?.value || "";

    const resultados = operadores.filter(operador => {
        const datos = [
            nombreOperador(operador),
            operador.telefono,
            operador.numero_licencia
        ].join(" ").toLowerCase();

        return datos.includes(texto) &&
            (!estado || estadoOperador(operador) === estado);
    });

    if (!resultados.length) {
        tabla.innerHTML = `
            <tr>
                <td colspan="5">No se encontraron operadores.</td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = resultados.map(operador => {
        const id = idOperador(operador);

        return `
            <tr>
                <td>
                    <strong>${escapar(nombreOperador(operador))}</strong>
                </td>

                <td>
                    ${escapar(operador.telefono || "No registrado")}
                </td>

                <td>
                    ${escapar(operador.numero_licencia || "No registrada")}
                </td>

                <td>
                    ${mostrarEstado(estadoOperador(operador))}
                </td>

                <td>
                    <button
                        type="button"
                        class="table-action"
                        data-accion="ver"
                        data-id="${escapar(id)}">
                        Ver
                    </button>

                    <button
                        type="button"
                        class="table-action"
                        data-accion="editar"
                        data-id="${escapar(id)}">
                        Editar
                    </button>

                    <button
                        type="button"
                        class="table-action"
                        data-accion="eliminar"
                        data-id="${escapar(id)}">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// ===================================
// VER DETALLES DEL OPERADOR
// ===================================

async function verOperador(id) {
    try {
        const operador = await peticion(
            `${API}/${encodeURIComponent(id)}`
        );

        const modalExistente = document.getElementById("operatorModal");

        if (modalExistente) {
            modalExistente.remove();
        }

        const fecha = operador.vigencia_licencia
            ? String(operador.vigencia_licencia).substring(0, 10)
            : "No registrada";

        const datos = [
            ["Nombre completo", operador.nombre_completo],
            ["Teléfono", operador.telefono],
            ["Correo electrónico", operador.correo],
            ["Número de licencia", operador.numero_licencia],
            ["Vigencia de licencia", fecha],
            ["Número de seguro social (NSS)", operador.numero_seguro_social],
            ["Número de INE", operador.numero_ine],
            ["Estado", estadoOperador(operador)]
        ];

        const modal = document.createElement("div");
        modal.id = "operatorModal";
        modal.className = "order-modal";

        modal.innerHTML = `
            <div class="order-modal-content">

                <div class="order-modal-header">
                    <h2>Detalles del operador</h2>

                    <button
                        type="button"
                        class="modal-close"
                        id="closeOperatorModal">
                        ×
                    </button>
                </div>

                <div class="order-modal-body">
                    <div class="order-details">
                        ${datos.map(([titulo, valor]) => `
                            <div class="detail-item">
                                <span>${escapar(titulo)}</span>
                                <strong>${escapar(valor || "No registrado")}</strong>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <div class="order-modal-footer">
                    <button
                        type="button"
                        class="modal-btn-secondary"
                        id="closeOperatorButton">
                        Cerrar
                    </button>
                </div>

            </div>
        `;

        document.body.appendChild(modal);

        requestAnimationFrame(() => {
            modal.classList.add("active");
        });

        const cerrar = () => modal.remove();

        modal.querySelector("#closeOperatorModal")
            .addEventListener("click", cerrar);

        modal.querySelector("#closeOperatorButton")
            .addEventListener("click", cerrar);

        modal.addEventListener("click", evento => {
            if (evento.target === modal) {
                cerrar();
            }
        });

        const cerrarConEscape = evento => {
            if (evento.key === "Escape") {
                cerrar();
                document.removeEventListener("keydown", cerrarConEscape);
            }
        };

        document.addEventListener("keydown", cerrarConEscape);

    } catch (error) {
        alert(error.message);
    }
}

// ===================================
// ELIMINAR OPERADOR (BAJA LÓGICA)
// ===================================

async function eliminarOperador(id) {
    const operador = operadores.find(
        elemento => String(idOperador(elemento)) === String(id)
    );

    if (!operador) {
        alert("No se encontró el operador.");
        return;
    }

    if (!confirm(
        `¿Deseas dar de baja a ${nombreOperador(operador)}?`
    )) {
        return;
    }

    try {
        await peticion(`${API}/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        await cargarDatos();
        mostrarOperadores();

        alert("Operador dado de baja correctamente.");

    } catch (error) {
        alert(error.message);
    }
}

// ===================================
// REGISTRO Y EDICIÓN DE OPERADORES
// ===================================

export async function inicializarNuevoOperador() {
    const formulario = document.getElementById("newOperatorForm");

    if (!formulario) return;

    const campo = id => document.getElementById(id);

    const obtenerValor = id => campo(id)?.value?.trim() || "";

    const asignarValor = (id, valor) => {
        const elemento = campo(id);

        if (elemento) {
            elemento.value = valor ?? "";
        }
    };

    const idEdicion = sessionStorage.getItem(CLAVE_EDICION);

    const botonGuardar = formulario.querySelector(
        'button[type="submit"]'
    );

    const titulo = document.querySelector(
        ".operator-form-page .page-header h1"
    );

    const descripcion = document.querySelector(
        ".operator-form-page .page-header p"
    );

    // ===================================
    // CARGAR DATOS PARA EDICIÓN
    // ===================================

    try {
        if (idEdicion) {
            const operador = await peticion(
                `${API}/${encodeURIComponent(idEdicion)}`
            );

            asignarValor("operatorName", operador.nombre_completo);
            asignarValor("operatorPhone", operador.telefono);
            asignarValor("operatorEmail", operador.correo);
            asignarValor("operatorNSS", operador.numero_seguro_social);
            asignarValor("operatorINE", operador.numero_ine);
            asignarValor("operatorLicense", operador.numero_licencia);

            asignarValor(
                "operatorLicenseValidity",
                operador.vigencia_licencia
                    ? String(operador.vigencia_licencia).substring(0, 10)
                    : ""
            );

            asignarValor("operatorStatus", operador.estado || "Activo");

            if (titulo) {
                titulo.textContent = "Editar operador";
            }

            if (descripcion) {
                descripcion.textContent =
                    "Actualiza la información del operador";
            }

            if (botonGuardar) {
                botonGuardar.textContent = "Guardar cambios";
            }

        } else {
            if (titulo) {
                titulo.textContent = "Agregar operador";
            }

            if (descripcion) {
                descripcion.textContent = "Registra un nuevo operador";
            }

            asignarValor("operatorStatus", "Activo");
        }

    } catch (error) {
        alert(error.message);
        return;
    }

    // ===================================
    // GUARDAR REGISTRO O CAMBIOS
    // ===================================

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const datos = {
            nombre_completo: obtenerValor("operatorName"),
            telefono: obtenerValor("operatorPhone"),
            correo: obtenerValor("operatorEmail"),
            numero_seguro_social: obtenerValor("operatorNSS"),
            numero_ine: obtenerValor("operatorINE"),
            numero_licencia: obtenerValor("operatorLicense"),
            vigencia_licencia: obtenerValor("operatorLicenseValidity") || null,
            estado: obtenerValor("operatorStatus") || "Activo"
        };

        if (!datos.nombre_completo || !datos.numero_licencia) {
            alert("El nombre y el número de licencia son obligatorios.");
            return;
        }

        if (botonGuardar) {
            botonGuardar.disabled = true;
        }

        try {
            await peticion(
                idEdicion
                    ? `${API}/${encodeURIComponent(idEdicion)}`
                    : API,
                {
                    method: idEdicion ? "PUT" : "POST",
                    body: JSON.stringify(datos)
                }
            );

            sessionStorage.removeItem(CLAVE_EDICION);

            alert(
                idEdicion
                    ? "Operador actualizado correctamente."
                    : "Operador registrado correctamente."
            );

            navegar("Operadores");

        } catch (error) {
            alert(error.message);

        } finally {
            if (botonGuardar) {
                botonGuardar.disabled = false;
            }
        }
    });

    // ===================================
    // CANCELAR
    // ===================================

    campo("cancelOperator")?.addEventListener("click", () => {
        sessionStorage.removeItem(CLAVE_EDICION);
        navegar("Operadores");
    });
}

"use strict";

/*
===========================================================
 ALIPSTR STORE
 script.js
===========================================================

 TERHUBUNG KE:
 Supabase Database
 Table: products

 KATEGORI DATABASE:
 uid
 account
 script

 KATEGORI HTML:
 uid
 accounts
 scripts

 FITUR:
 - Customer membaca produk dari Supabase
 - Admin login
 - Admin tambah produk
 - Admin edit produk
 - Admin hapus produk
 - Status available / sold / hidden
 - Produk admin otomatis muncul di customer
 - Realtime update
 - Search UID
 - Search Akun
 - Search Script
 - Filter admin
 - Statistik produk
 - Banner slider
 - WhatsApp Buy
 - Toast
 - Loading screen
 - SPA navigation
===========================================================
*/


/* =========================================================
   1. KONFIGURASI SUPABASE
========================================================= */

const SUPABASE_URL =
    "https://ddxzijwoldjaxejdykea.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_Sv7Fg369WyrjyRkJYaDyUA_UtoaOoAJ";


if (!window.supabase) {

    console.error(
        "Supabase JS belum dimuat."
    );

} else {

    window.alipstrSupabase =
        window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_PUBLISHABLE_KEY
        );

}


const supabaseClient =
    window.alipstrSupabase;


/* =========================================================
   2. KONFIGURASI WEBSITE
========================================================= */

const CONFIG = {

    table:
        "products",

    whatsapp:
        "6285840840520",

    loadingTime:
        1000,

    bannerInterval:
        4000

};


/* =========================================================
   3. STATE APLIKASI
========================================================= */

const state = {

    products: [],

    adminProducts: [],

    currentRoute:
        "home",

    currentAdminFilter:
        "all",

    currentBanner:
        0,

    currentUser:
        null,

    editingProductId:
        null,

    isAdmin:
        false

};


/* =========================================================
   4. HELPER DOM
========================================================= */

const $ = (
    selector
) => {

    return document.querySelector(
        selector
    );

};


const $$ = (
    selector
) => {

    return [
        ...document.querySelectorAll(
            selector
        )
    ];

};


/* =========================================================
   5. KATEGORI DATABASE ↔ HTML
========================================================= */

function databaseCategory(
    category
) {

    const map = {

        uid:
            "uid",

        accounts:
            "account",

        account:
            "account",

        scripts:
            "script",

        script:
            "script"

    };


    return (
        map[category] ||
        category
    );

}


function htmlCategory(
    category
) {

    const map = {

        uid:
            "uid",

        account:
            "accounts",

        accounts:
            "accounts",

        script:
            "scripts",

        scripts:
            "scripts"

    };


    return (
        map[category] ||
        category
    );

}


/* =========================================================
   6. LABEL KATEGORI
========================================================= */

function categoryLabel(
    category
) {

    const dbCategory =
        databaseCategory(
            category
        );


    const labels = {

        uid:
            "UID FREE FIRE",

        account:
            "AKUN FREE FIRE",

        script:
            "SCRIPT GENERATOR"

    };


    return (
        labels[dbCategory] ||
        "PRODUK"
    );

}


/* =========================================================
   7. FORMAT RUPIAH
========================================================= */

function formatRupiah(
    value
) {

    const number =
        Number(value) || 0;


    return new Intl.NumberFormat(
        "id-ID",
        {

            style:
                "currency",

            currency:
                "IDR",

            minimumFractionDigits:
                0,

            maximumFractionDigits:
                0

        }
    ).format(
        number
    );

}


/* =========================================================
   8. ESCAPE HTML
========================================================= */

function escapeHTML(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(
        value
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   9. TOAST
========================================================= */

function showToast(
    message,
    type = "success"
) {

    let container =
        $("#toast-container");


    if (
        !container
    ) {

        container =
            document.createElement(
                "div"
            );


        container.id =
            "toast-container";


        container.className =
            "toast-container";


        document.body.appendChild(
            container
        );

    }


    const toast =
        document.createElement(
            "div"
        );


    toast.className =
        `toast toast-${type}`;


    toast.textContent =
        message;


    container.appendChild(
        toast
    );


    setTimeout(
        () => {

            toast.classList.add(
                "toast-hide"
            );


            setTimeout(
                () => {

                    toast.remove();

                },
                300
            );

        },
        3000
    );

}


/* =========================================================
   10. LOADING SCREEN
========================================================= */

function initializeLoading() {

    const loading =
        $("#loading-screen");


    const app =
        $("#app");


    if (
        app
    ) {

        app.hidden =
            false;

    }


    setTimeout(
        () => {

            if (
                loading
            ) {

                loading.classList.add(
                    "loading-hidden"
                );


                setTimeout(
                    () => {

                        loading.style.display =
                            "none";

                    },
                    400
                );

            }

        },
        CONFIG.loadingTime
    );

}


/* =========================================================
   11. NAVIGASI SPA
========================================================= */

function navigateTo(
    route
) {

    const validRoutes = [

        "home",

        "uid",

        "accounts",

        "scripts"

    ];


    if (
        !validRoutes.includes(
            route
        )
    ) {

        route =
            "home";

    }


    state.currentRoute =
        route;


    $$(
        ".page-section"
    ).forEach(
        page => {

            const isActive =
                page.dataset.page ===
                route;


            page.hidden =
                !isActive;


            page.classList.toggle(
                "active",
                isActive
            );

        }
    );


    $$(
        ".nav-link"
    ).forEach(
        link => {

            link.classList.toggle(

                "active",

                link.dataset.route ===
                route

            );

        }
    );


    const nav =
        $("#main-navigation");


    const menuToggle =
        $("#menu-toggle");


    if (
        nav
    ) {

        nav.classList.remove(
            "open"
        );

    }


    if (
        menuToggle
    ) {

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    }


    if (
        route ===
        "uid"
    ) {

        renderCustomerCategory(
            "uid"
        );

    }


    if (
        route ===
        "accounts"
    ) {

        renderCustomerCategory(
            "accounts"
        );

    }


    if (
        route ===
        "scripts"
    ) {

        renderCustomerCategory(
            "scripts"
        );

    }


    window.scrollTo(
        {
            top:
                0,

            behavior:
                "smooth"
        }
    );

}


function initializeNavigation() {

    $$(
        "[data-route]"
    ).forEach(
        element => {

            element.addEventListener(
                "click",
                event => {

                    const route =
                        element.dataset.route;


                    if (
                        route
                    ) {

                        event.preventDefault();


                        navigateTo(
                            route
                        );

                    }

                }
            );

        }
    );


    window.addEventListener(
        "hashchange",
        () => {

            const route =
                window.location.hash
                    .replace(
                        "#",
                        ""
                    );


            navigateTo(
                route ||
                "home"
            );

        }
    );


    const initialRoute =
        window.location.hash
            .replace(
                "#",
                ""
            );


    navigateTo(
        initialRoute ||
        "home"
    );

}


/* =========================================================
   12. MOBILE MENU
========================================================= */

function initializeMobileMenu() {

    const toggle =
        $("#menu-toggle");


    const navigation =
        $("#main-navigation");


    if (
        !toggle ||
        !navigation
    ) {

        return;

    }


    toggle.addEventListener(
        "click",
        () => {

            const isOpen =
                navigation.classList.toggle(
                    "open"
                );


            toggle.setAttribute(
                "aria-expanded",
                String(
                    isOpen
                )
            );

        }
    );

}


/* =========================================================
   13. BANNER SLIDER
========================================================= */

function initializeBanner() {

    const slider =
        $("#banner-slider");


    if (
        !slider
    ) {

        return;

    }


    const slides =
        $$(
            ".banner-slide"
        );


    const indicators =
        $$(
            ".banner-indicator"
        );


    if (
        slides.length ===
        0
    ) {

        return;

    }


    function showSlide(
        index
    ) {

        state.currentBanner =
            (
                index +
                slides.length
            ) %
            slides.length;


        slides.forEach(
            (
                slide,
                i
            ) => {

                const active =
                    i ===
                    state.currentBanner;


                slide.classList.toggle(
                    "active",
                    active
                );


                slide.hidden =
                    !active;

            }
        );


        indicators.forEach(
            (
                indicator,
                i
            ) => {

                const active =
                    i ===
                    state.currentBanner;


                indicator.classList.toggle(
                    "active",
                    active
                );


                indicator.setAttribute(
                    "aria-selected",
                    String(
                        active
                    )
                );

            }
        );

    }


    $$(
        "[data-banner-action]"
    ).forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    const action =
                        button.dataset
                            .bannerAction;


                    if (
                        action ===
                        "next"
                    ) {

                        showSlide(
                            state.currentBanner +
                            1
                        );

                    }


                    if (
                        action ===
                        "previous"
                    ) {

                        showSlide(
                            state.currentBanner -
                            1
                        );

                    }

                }
            );

        }
    );


    indicators.forEach(
        indicator => {

            indicator.addEventListener(
                "click",
                () => {

                    showSlide(
                        Number(
                            indicator.dataset
                                .bannerSlide
                        )
                    );

                }
            );

        }
    );


    showSlide(
        0
    );


    setInterval(
        () => {

            showSlide(
                state.currentBanner +
                1
            );

        },
        CONFIG.bannerInterval
    );

}


/* =========================================================
   14. AMBIL DATA CUSTOMER
========================================================= */

async function loadCustomerProducts() {

    if (
        !supabaseClient
    ) {

        return;

    }


    try {

        const {
            data,
            error
        } =
            await supabaseClient
                .from(
                    CONFIG.table
                )
                .select(
                    "*"
                )
                .eq(
                    "status",
                    "available"
                )
                .order(
                    "created_at",
                    {
                        ascending:
                            false
                    }
                );


        if (
            error
        ) {

            console.error(
                error
            );


            showToast(
                "Gagal mengambil data produk.",
                "error"
            );


            return;

        }


        state.products =
            data ||
            [];


        renderAllCustomerProducts();

    }

    catch (
        error
    ) {

        console.error(
            error
        );


        showToast(
            "Terjadi kesalahan koneksi database.",
            "error"
        );

    }

}


/* =========================================================
   15. RENDER SEMUA CUSTOMER
========================================================= */

function renderAllCustomerProducts() {

    renderCustomerCategory(
        "uid"
    );


    renderCustomerCategory(
        "accounts"
    );


    renderCustomerCategory(
        "scripts"
    );

}


/* =========================================================
   16. SEARCH CUSTOMER
========================================================= */

function getSearchValue(
    category
) {

    const ids = {

        uid:
            "#uid-search",

        accounts:
            "#account-search",

        scripts:
            "#script-search"

    };


    const input =
        $(
            ids[category]
        );


    return (
        input?.value ||
        ""
    )
        .trim()
        .toLowerCase();

}


/* =========================================================
   17. FILTER CUSTOMER
========================================================= */

function filterCustomerProducts(
    category
) {

    const dbCategory =
        databaseCategory(
            category
        );


    const search =
        getSearchValue(
            category
        );


    return state.products.filter(
        product => {

            if (
                product.category !==
                dbCategory
            ) {

                return false;

            }


            if (
                !search
            ) {

                return true;

            }


            const text = [

                product.name,

                product.uid_number,

                product.uid_type,

                product.description

            ]
                .filter(
                    Boolean
                )
                .join(
                    " "
                )
                .toLowerCase();


            return text.includes(
                search
            );

        }
    );

}


/* =========================================================
   18. RENDER CUSTOMER CATEGORY
========================================================= */

function renderCustomerCategory(
    category
) {

    const containers = {

        uid:
            "#uid-products",

        accounts:
            "#account-products",

        scripts:
            "#script-products"

    };


    const emptyStates = {

        uid:
            "#uid-empty",

        accounts:
            "#account-empty",

        scripts:
            "#script-empty"

    };


    const container =
        $(
            containers[category]
        );


    const empty =
        $(
            emptyStates[category]
        );


    if (
        !container
    ) {

        return;

    }


    const products =
        filterCustomerProducts(
            category
        );


    container.innerHTML =
        "";


    if (
        products.length ===
        0
    ) {

        if (
            empty
        ) {

            empty.hidden =
                false;

        }


        return;

    }


    if (
        empty
    ) {

        empty.hidden =
            true;

    }


    products.forEach(
        product => {

            container.appendChild(
                createCustomerCard(
                    product
                )
            );

        }
    );

}


/* =========================================================
   19. CUSTOMER PRODUCT CARD
========================================================= */

function createCustomerCard(
    product
) {

    const card =
        document.createElement(
            "article"
        );


    card.className =
        "product-card";


    card.dataset.productId =
        product.id;


    const image =
        product.image_url ||
        product.image ||
        "";


    const imageHTML =

        image

            ?

        `

        <img
            src="${escapeHTML(image)}"
            alt="${escapeHTML(product.name)}"
            loading="lazy"
        >

        `

            :

        `

        <div class="product-image-placeholder">

            <span>
                ${escapeHTML(
                    categoryLabel(
                        product.category
                    )
                )}
            </span>

        </div>

        `;


    let uidInfo =
        "";


    if (
        databaseCategory(
            product.category
        ) ===
        "uid"
    ) {

        uidInfo = `

            <div class="product-detail">

                <span>ID UID</span>

                <strong>
                    ${escapeHTML(
                        product.uid_number ||
                        "-"
                    )}
                </strong>

            </div>


            <div class="product-detail">

                <span>Jenis UID</span>

                <strong>
                    ${escapeHTML(
                        product.uid_type ||
                        "-"
                    )}
                </strong>

            </div>

        `;

    }


    card.innerHTML = `

        <div class="product-image">

            ${imageHTML}

        </div>


        <div class="product-card-content">

            <span class="product-category">

                ${escapeHTML(
                    categoryLabel(
                        product.category
                    )
                )}

            </span>


            <h3>

                ${escapeHTML(
                    product.name
                )}

            </h3>


            ${uidInfo}


            <p>

                ${escapeHTML(
                    product.description ||
                    "Tidak ada keterangan."
                )}

            </p>


            <div class="product-card-footer">

                <strong class="product-price">

                    ${formatRupiah(
                        product.price
                    )}

                </strong>


                <button
                    type="button"
                    class="primary-button buy-button"
                    data-buy-product="${escapeHTML(
                        product.id
                    )}"
                >
                    BUY
                </button>

            </div>

        </div>

    `;


    return card;

}


/* =========================================================
   20. WHATSAPP BUY
========================================================= */

function buyProduct(
    productId
) {

    const product =
        state.products.find(
            item =>
                String(
                    item.id
                ) ===
                String(
                    productId
                )
        );


    if (
        !product
    ) {

        showToast(
            "Produk tidak ditemukan.",
            "error"
        );


        return;

    }


    const dbCategory =
        databaseCategory(
            product.category
        );


    let message =

        "HALO ADMIN, SAYA MAU BELI " +

        categoryLabel(
            dbCategory
        ) +

        "\n\n";


    message +=

        "NAMA PRODUK: " +

        (
            product.name ||
            "-"
        ) +

        "\n";


    if (
        dbCategory ===
        "uid"
    ) {

        message +=

            "ID UID: " +

            (
                product.uid_number ||
                "-"
            ) +

            "\n";


        message +=

            "JENIS UID: " +

            (
                product.uid_type ||
                "-"
            ) +

            "\n";

    }


    message +=

        "HARGA: " +

        formatRupiah(
            product.price
        ) +

        "\n";


    message +=

        "KETERANGAN: " +

        (
            product.description ||
            "-"
        ) +

        "\n\n";


    message +=

        "TOLONG INFORMASIKAN YA ADMIN 😃";


    const url =

        "https://wa.me/" +

        CONFIG.whatsapp +

        "?text=" +

        encodeURIComponent(
            message
        );


    window.open(
        url,
        "_blank",
        "noopener,noreferrer"
    );

}


/* =========================================================
   21. ADMIN LOAD PRODUCTS
========================================================= */

async function loadAdminProducts() {

    if (
        !supabaseClient
    ) {

        return;

    }


    if (
        !state.isAdmin
    ) {

        return;

    }


    try {

        const {
            data,
            error
        } =
            await supabaseClient
                .from(
                    CONFIG.table
                )
                .select(
                    "*"
                )
                .order(
                    "created_at",
                    {
                        ascending:
                            false
                    }
                );


        if (
            error
        ) {

            console.error(
                error
            );


            showToast(
                "Gagal memuat produk admin.",
                "error"
            );


            return;

        }


        state.adminProducts =
            data ||
            [];


        renderAdminProducts();


        updateAdminStats();

    }

    catch (
        error
    ) {

        console.error(
            error
        );

    }

}


/* =========================================================
   22. FILTER ADMIN
========================================================= */

function getFilteredAdminProducts() {

    if (
        state.currentAdminFilter ===
        "all"
    ) {

        return state.adminProducts;

    }


    const dbCategory =
        databaseCategory(
            state.currentAdminFilter
        );


    return state.adminProducts.filter(
        product =>
            product.category ===
            dbCategory
    );

}


/* =========================================================
   23. RENDER ADMIN PRODUCTS
========================================================= */

function renderAdminProducts() {

    const container =
        $("#admin-product-list");


    const empty =
        $("#admin-products-empty");


    if (
        !container
    ) {

        return;

    }


    const products =
        getFilteredAdminProducts();


    container.innerHTML =
        "";


    if (
        products.length ===
        0
    ) {

        if (
            empty
        ) {

            empty.hidden =
                false;

        }


        return;

    }


    if (
        empty
    ) {

        empty.hidden =
            true;

    }


    products.forEach(
        product => {

            const item =
                document.createElement(
                    "article"
                );


            item.className =
                "admin-product-card";


            item.innerHTML = `

                <div class="admin-product-card-info">

                    <span class="product-category">

                        ${escapeHTML(
                            categoryLabel(
                                product.category
                            )
                        )}

                    </span>


                    <h3>

                        ${escapeHTML(
                            product.name
                        )}

                    </h3>


                    <p>

                        Harga:
                        <strong>

                            ${formatRupiah(
                                product.price
                            )}

                        </strong>

                    </p>


                    ${
                        product.uid_number

                            ?

                        `

                        <p>
                            UID:
                            ${escapeHTML(
                                product.uid_number
                            )}
                        </p>

                        `

                            :

                        ""

                    }


                    <span class="product-status status-${escapeHTML(
                        product.status
                    )}">

                        ${escapeHTML(
                            product.status
                        )}

                    </span>

                </div>


                <div class="admin-product-card-actions">

                    <button
                        type="button"
                        class="secondary-button"
                        data-edit-product="${escapeHTML(
                            product.id
                        )}"
                    >
                        Edit
                    </button>


                    ${
                        product.status ===
                        "available"

                            ?

                        `

                        <button
                            type="button"
                            class="secondary-button"
                            data-mark-sold="${escapeHTML(
                                product.id
                            )}"
                        >
                            Tandai Terjual
                        </button>

                        `

                            :

                        ""

                    }


                    <button
                        type="button"
                        class="secondary-button"
                        data-hide-product="${escapeHTML(
                            product.id
                        )}"
                    >
                        Sembunyikan
                    </button>


                    <button
                        type="button"
                        class="danger-button"
                        data-delete-product="${escapeHTML(
                            product.id
                        )}"
                    >
                        Hapus
                    </button>

                </div>

            `;


            container.appendChild(
                item
            );

        }
    );

}


/* =========================================================
   24. ADMIN STATISTICS
========================================================= */

function updateAdminStats() {

    const uid =
        state.adminProducts.filter(
            product =>
                product.category ===
                "uid"
        ).length;


    const accounts =
        state.adminProducts.filter(
            product =>
                product.category ===
                "account"
        ).length;


    const scripts =
        state.adminProducts.filter(
            product =>
                product.category ===
                "script"
        ).length;


    const total =
        state.adminProducts.length;


    const uidElement =
        $("#admin-stat-uid");


    const accountElement =
        $("#admin-stat-accounts");


    const scriptElement =
        $("#admin-stat-scripts");


    const totalElement =
        $("#admin-stat-total");


    if (
        uidElement
    ) {

        uidElement.textContent =
            uid;

    }


    if (
        accountElement
    ) {

        accountElement.textContent =
            accounts;

    }


    if (
        scriptElement
    ) {

        scriptElement.textContent =
            scripts;

    }


    if (
        totalElement
    ) {

        totalElement.textContent =
            total;

    }

}


/* =========================================================
   25. ADMIN ADD PRODUCT
========================================================= */

async function addProduct(
    form
) {

    const formData =
        new FormData(
            form
        );


    const rawCategory =
        formData.get(
            "category"
        );


    const category =
        databaseCategory(
            rawCategory
        );


    const name =
        String(
            formData.get(
                "name"
            ) ||
            ""
        ).trim();


    const uid =
        String(
            formData.get(
                "uid"
            ) ||
            ""
        ).trim();


    const uidType =
        String(
            formData.get(
                "uidType"
            ) ||
            ""
        ).trim();


    const price =
        Number(
            formData.get(
                "price"
            )
        );


    const description =
        String(
            formData.get(
                "description"
            ) ||
            ""
        ).trim();


    const image =
        String(
            formData.get(
                "image"
            ) ||
            ""
        ).trim();


    const status =
        formData.get(
            "status"
        ) ||
        "available";


    if (
        !category ||
        !name ||
        !price ||
        !description
    ) {

        showToast(
            "Lengkapi data produk terlebih dahulu.",
            "error"
        );


        return false;

    }


    try {

        const {
            error
        } =
            await supabaseClient
                .from(
                    CONFIG.table
                )
                .insert({

                    category:
                        category,

                    name:
                        name,

                    uid_number:
                        category ===
                        "uid"

                            ?

                        (
                            uid ||
                            null
                        )

                            :

                        null,

                    uid_type:
                        category ===
                        "uid"

                            ?

                        (
                            uidType ||
                            null
                        )

                            :

                        null,

                    price:
                        price,

                    description:
                        description,

                    image_url:
                        image ||
                        null,

                    status:
                        status

                });


        if (
            error
        ) {

            console.error(
                error
            );


            showToast(
                "Gagal menambahkan produk.",
                "error"
            );


            return false;

        }


        showToast(
            "Produk berhasil ditambahkan.",
            "success"
        );


        form.reset();


        hideConditionalFields();


        await loadAdminProducts();


        await loadCustomerProducts();


        return true;

    }

    catch (
        error
    ) {

        console.error(
            error
        );


        showToast(
            "Terjadi kesalahan.",
            "error"
        );


        return false;

    }

}


/* =========================================================
   26. ADMIN DELETE PRODUCT
========================================================= */

async function deleteProduct(
    productId
) {

    const confirmed =
        window.confirm(
            "Yakin ingin menghapus produk ini? Data akan dihapus dari database."
        );


    if (
        !confirmed
    ) {

        return;

    }


    try {

        const {
            error
        } =
            await supabaseClient
                .from(
                    CONFIG.table
                )
                .delete()
                .eq(
                    "id",
                    productId
                );


        if (
            error
        ) {

            console.error(
                error
            );


            showToast(
                "Produk gagal dihapus.",
                "error"
            );


            return;

        }


        showToast(
            "Produk berhasil dihapus.",
            "success"
        );


        await loadAdminProducts();


        await loadCustomerProducts();

    }

    catch (
        error
    ) {

        console.error(
            error
        );

    }

}


/* =========================================================
   27. UPDATE STATUS
========================================================= */

async function updateProductStatus(
    productId,
    status
) {

    try {

        const {
            error
        } =
            await supabaseClient
                .from(
                    CONFIG.table
                )
                .update({

                    status:
                        status

                })
                .eq(
                    "id",
                    productId
                );


        if (
            error
        ) {

            console.error(
                error
            );


            showToast(
                "Gagal mengubah status.",
                "error"
            );


            return;

        }


        showToast(
            "Status produk berhasil diperbarui.",
            "success"
        );


        await loadAdminProducts();


        await loadCustomerProducts();

    }

    catch (
        error
    ) {

        console.error(
            error
        );

    }

}


/* =========================================================
   28. ADMIN LOGIN
========================================================= */

async function adminLogin(
    username,
    password
) {

    /*
    =======================================================
    PENTING:

    Username/password TIDAK ditaruh di sini.

    Jangan menulis kredensial admin langsung ke JavaScript
    karena semua kode frontend dapat dilihat pengunjung.

    Login yang aman harus menggunakan Supabase Auth.

    Form HTML kamu menggunakan "username", sedangkan
    Supabase Auth menggunakan email.

    Solusi:
    Buat akun admin di Supabase Authentication.

    Username dapat disimpan sebagai metadata/profil.

    =======================================================
    */


    showToast(
        "Sistem login perlu dikonfigurasi dengan Supabase Auth.",
        "info"
    );

}


/* =========================================================
   29. ADMIN LOGOUT
========================================================= */

async function adminLogout() {

    if (
        !supabaseClient
    ) {

        return;

    }


    const {
        error
    } =
        await supabaseClient.auth
            .signOut();


    if (
        error
    ) {

        console.error(
            error
        );


        showToast(
            "Gagal logout.",
            "error"
        );


        return;

    }


    state.currentUser =
        null;


    state.isAdmin =
        false;


    showAdminLogin();


    showToast(
        "Berhasil keluar dari admin.",
        "success"
    );

}


/* =========================================================
   30. ADMIN LOGIN / DASHBOARD VIEW
========================================================= */

function showAdminLogin() {

    const adminView =
        $("#admin-view");


    const login =
        $("#admin-login");


    const dashboard =
        $("#admin-dashboard");


    if (
        adminView
    ) {

        adminView.hidden =
            false;

    }


    if (
        login
    ) {

        login.hidden =
            false;

    }


    if (
        dashboard
    ) {

        dashboard.hidden =
            true;

    }

}


function showAdminDashboard() {

    const adminView =
        $("#admin-view");


    const login =
        $("#admin-login");


    const dashboard =
        $("#admin-dashboard");


    if (
        adminView
    ) {

        adminView.hidden =
            false;

    }


    if (
        login
    ) {

        login.hidden =
            true;

    }


    if (
        dashboard
    ) {

        dashboard.hidden =
            false;

    }


    loadAdminProducts();

}


/* =========================================================
   31. ADMIN FORM CONDITIONAL UID
========================================================= */

function hideConditionalFields() {

    $$(
        '[data-field-category="uid"]'
    ).forEach(
        field => {

            field.hidden =
                true;

        }
    );

}


function showConditionalFields(
    category
) {

    const dbCategory =
        databaseCategory(
            category
        );


    $$(
        ".conditional-field"
    ).forEach(
        field => {

            const target =
                field.dataset
                    .fieldCategory;


            field.hidden =
                target !==
                dbCategory;

        }
    );

}


/* =========================================================
   32. ADMIN FORM INIT
========================================================= */

function initializeAdminForm() {

    const form =
        $("#admin-product-form");


    const categorySelect =
        $("#product-category");


    if (
        categorySelect
    ) {

        categorySelect.addEventListener(
            "change",
            () => {

                showConditionalFields(
                    categorySelect.value
                );

            }
        );

    }


    if (
        form
    ) {

        form.addEventListener(
            "submit",
            async event => {

                event.preventDefault();


                await addProduct(
                    form
                );

            }
        );

    }


    const reset =
        $("#reset-product-form");


    if (
        reset
    ) {

        reset.addEventListener(
            "click",
            () => {

                state.editingProductId =
                    null;


                setTimeout(
                    () => {

                        hideConditionalFields();

                    },
                    0
                );

            }
        );

    }

}


/* =========================================================
   33. ADMIN FILTER TABS
========================================================= */

function initializeAdminFilters() {

    $$(
        "[data-admin-filter]"
    ).forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    state.currentAdminFilter =

                        button.dataset
                            .adminFilter;


                    $$(
                        "[data-admin-filter]"
                    ).forEach(
                        tab => {

                            tab.classList.toggle(

                                "active",

                                tab ===
                                button

                            );


                            tab.setAttribute(

                                "aria-selected",

                                String(
                                    tab ===
                                    button
                                )

                            );

                        }
                    );


                    renderAdminProducts();

                }
            );

        }
    );

}


/* =========================================================
   34. SEARCH LISTENER
========================================================= */

function initializeSearch() {

    $$(
        "[data-search-category]"
    ).forEach(
        input => {

            input.addEventListener(
                "input",
                () => {

                    renderCustomerCategory(

                        input.dataset
                            .searchCategory

                    );

                }
            );

        }
    );

}


/* =========================================================
   35. GLOBAL CLICK EVENTS
========================================================= */

function initializeGlobalEvents() {

    document.addEventListener(
        "click",
        async event => {


            /* BUY */

            const buyButton =
                event.target.closest(
                    "[data-buy-product]"
                );


            if (
                buyButton
            ) {

                buyProduct(
                    buyButton.dataset
                        .buyProduct
                );


                return;

            }


            /* DELETE */

            const deleteButton =
                event.target.closest(
                    "[data-delete-product]"
                );


            if (
                deleteButton
            ) {

                await deleteProduct(
                    deleteButton.dataset
                        .deleteProduct
                );


                return;

            }


            /* MARK SOLD */

            const soldButton =
                event.target.closest(
                    "[data-mark-sold]"
                );


            if (
                soldButton
            ) {

                await updateProductStatus(

                    soldButton.dataset
                        .markSold,

                    "sold"

                );


                return;

            }


            /* HIDE */

            const hideButton =
                event.target.closest(
                    "[data-hide-product]"
                );


            if (
                hideButton
            ) {

                await updateProductStatus(

                    hideButton.dataset
                        .hideProduct,

                    "hidden"

                );


                return;

            }


            /* ADMIN LOGOUT */

            const logoutButton =
                event.target.closest(
                    '[data-action="admin-logout"]'
                );


            if (
                logoutButton
            ) {

                await adminLogout();

                return;

            }


            /* BACK TO STORE */

            const backButton =
                event.target.closest(
                    '[data-action="back-to-store"]'
                );


            if (
                backButton
            ) {

                const adminView =
                    $("#admin-view");


                if (
                    adminView
                ) {

                    adminView.hidden =
                        true;

                }


                const customer =
                    $("#customer-view");


                if (
                    customer
                ) {

                    customer.hidden =
                        false;

                }


                navigateTo(
                    "home"
                );


                return;

            }


            /* OPEN SETTINGS */

            const settingsButton =
                event.target.closest(
                    '[data-action="open-settings"]'
                );


            if (
                settingsButton
            ) {

                openSettings();

                return;

            }

        }
    );

}


/* =========================================================
   36. SETTINGS
========================================================= */

function openSettings() {

    const message =

        "alipstr UID SHOP\n\n" +

        "Versi Website: 1.0.0\n" +

        "Status: Online\n\n" +

        "Admin Panel tersedia melalui akses admin.";


    window.alert(
        message
    );

}


/* =========================================================
   37. ADMIN AUTH SESSION
========================================================= */

async function initializeAuth() {

    if (
        !supabaseClient
    ) {

        return;

    }


    const {
        data
    } =
        await supabaseClient.auth
            .getSession();


    if (
        data?.session
    ) {

        state.currentUser =
            data.session.user;


        state.isAdmin =
            true;


        showAdminDashboard();

    }


    supabaseClient.auth
        .onAuthStateChange(
            (
                event,
                session
            ) => {

                state.currentUser =
                    session?.user ||
                    null;


                state.isAdmin =
                    Boolean(
                        session?.user
                    );

            }
        );

}


/* =========================================================
   38. REALTIME SUPABASE
========================================================= */

function initializeRealtime() {

    if (
        !supabaseClient
    ) {

        return;

    }


    supabaseClient
        .channel(
            "alipstr-products-realtime"
        )
        .on(

            "postgres_changes",

            {

                event:
                    "*",

                schema:
                    "public",

                table:
                    CONFIG.table

            },

            async payload => {

                console.log(
                    "Database berubah:",
                    payload
                );


                await loadCustomerProducts();


                if (
                    state.isAdmin
                ) {

                    await loadAdminProducts();

                }

            }

        )
        .subscribe();

}


/* =========================================================
   39. START APPLICATION
========================================================= */

async function initializeApp() {

    console.log(
        "ALIPSTR STORE STARTING..."
    );


    initializeLoading();


    initializeNavigation();


    initializeMobileMenu();


    initializeBanner();


    initializeSearch();


    initializeAdminForm();


    initializeAdminFilters();


    initializeGlobalEvents();


    await loadCustomerProducts();


    await initializeAuth();


    initializeRealtime();


    console.log(
        "ALIPSTR STORE READY."
    );

}


/* =========================================================
   40. DOM READY
========================================================= */

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApp
    );

} else {

    initializeApp();

}


/* =========================================================
   41. PUBLIC API
========================================================= */

window.AlipstrStore = {

    loadCustomerProducts,

    loadAdminProducts,

    addProduct,

    deleteProduct,

    updateProductStatus,

    buyProduct,

    formatRupiah,

    navigateTo,

    showToast

};
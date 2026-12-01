"use strict";

const products = [
  {"id": "sweet", "name": "هوگو بوس جاست دیفرنت", "english": "Hugo Just Different", "brand": "VERSACE", "gender": "women", "scent": "sweet", "art": "product-sweet.png", "photo": "perfume-pink-figma.png", "price":1550000, "sizes":[30,50,100]},
  {"id": "amber", "name": "شنل اگویست پلاتینیوم", "english": "Tiziana Terenzi", "brand": "CHANEL", "gender": "unisex", "scent": "sweet", "art": "product-amber.png", "photo": "perfume-amber.png", "price":1550000, "sizes":[30,50,75,100], "original":true},
  {"id": "pink", "name": "شنل بلو پرفیوم", "english": "Bleu De Chanel Parfum", "brand": "VERSACE", "gender": "men", "scent": "bitter", "art": "product-pink.png", "photo": "perfume-pink-figma.png", "price":1550000, "sizes":[30,50,100]},
  {"id": "blue", "name": "شنل اگویست پلاتینیوم", "english": "Tiziana Terenzi", "brand": "CHANEL", "gender": "men", "scent": "fresh", "art": "product-blue.png", "photo": "perfume-blue.png", "price":1550000, "sizes":[50,75,100], "original":true},
  {"id": "givenchy", "name": "جیونچی آنجئو دمون له پارفیوم اند آکورد ایلیسیت", "english": "GIVENCHY - Ange ou Demon Le Parfum & Accord Illicit", "brand": "GIVENCHY", "gender": "women", "scent": "bitter", "art": "product-blue.png", "photo": "perfume-blue.png", "price":2550000, "sizes":[30,50,75,100], "original":true},
  {"id": "indigo", "name": "عطر روبی دی تمنتا", "english": "Ruby di Temptation", "brand": "TIZIANA TERENZI", "gender": "unisex", "scent": "cool", "art": "perfume-indigo.png", "photo": "perfume-indigo.png", "price":1750000, "sizes":[30,50,75,100], "original":true}
];
const inventory = new Map(products.map((product) => [product.id, product]));
const genderLabels = { men: "مردانه", women: "زنانه", unisex: "مشترک" };
const scentLabels = { sweet: "شیرین", bitter: "تلخ", fresh: "ملایم", cool: "خنک" };
const statusLabels = { processing: "در حال پردازش", delivered: "تحویل شده", returned: "مرجوع شده", cancelled: "لغو شده" };
const specialOffers = new Set(["sweet", "pink", "indigo"]);
const persianNumber = new Intl.NumberFormat("fa-IR");
const persianDate = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" });
const mobile = matchMedia("(max-width: 56rem)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const motion = () => reducedMotion.matches ? "instant" : "smooth";
const localeDigits = (value) => persianNumber.format(value);
const money = (value) => localeDigits(value) + " تومان";
const volume = (size) => localeDigits(size) + " میلی‌لیتر";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const page = document.body.dataset.page;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, className) {
  const node = element("button", text, className);
  node.type = "button";
  return node;
}

function photo(file, alt = "") {
  const node = element("img");
  node.src = "assets/" + file;
  node.alt = alt;
  return node;
}

function link(href, text, className) {
  const node = element("a", text, className);
  node.href = href;
  return node;
}

function announce(message) {
  const status = $("#shop-status");
  if (status) status.textContent = message;
}

function normalizeText(value) {
  return String(value ?? "").normalize("NFKC").toLowerCase()
    .replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\u064b-\u065f\u200c\u200d]/g, "").trim();
}

function formValues(form) {
  return Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value).trim()]));
}

function replaceQuery(params) {
  const next = new URL(location.href);
  next.search = params.toString();
  if (next.href === location.href) return true;
  try {
    history.replaceState(null, "", next);
    return true;
  } catch (error) {
    if (error.name !== "SecurityError") throw error;
    return false;
  }
}

function inputsFromRecord(form, record) {
  for (const [name, value] of Object.entries(record ?? {})) {
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLElement && typeof value === "string") field.value = value;
  }
}

const sessionRecords = new Map();

function stored(key, fallback) {
  try {
    const record = localStorage.getItem(key);
    if (record !== null) return JSON.parse(record);
  } catch {
    // The current page can continue when browser storage is unavailable.
  }
  return sessionRecords.get(key) ?? fallback;
}

function persist(key, record) {
  sessionRecords.set(key, record);
  try {
    localStorage.setItem(key, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

const cartStorage = "jeawaz-cart";
const ordersStorage = "jeawaz-orders";
const profileStorage = "jeawaz-profile";
const addressStorage = "jeawaz-address";
const draftStorage = "jeawaz-contact-draft";
const reviewsStorage = "jeawaz-reviews";
const articleCommentsStorage = "jeawaz-article-comments";
const starterCart = [["sweet", 1], ["amber", 1], ["pink", 1], ["blue", 1]];
const sizeAdjustments = new Map([[30, -250000], [50, 0], [75, 350000], [100, 650000]]);
const shippingRates = { standard: 0, express: 85000 };

function parseLine(key) {
  if (typeof key !== "string") return null;
  const [id, volumeKey] = key.split(":");
  const product = inventory.get(id);
  const size = Number(volumeKey || 50);
  if (!product || !product.sizes.includes(size)) return null;
  return { product, size };
}

function readCart() {
  const source = stored(cartStorage, starterCart);
  if (!Array.isArray(source)) return new Map(starterCart);

  return new Map(source.filter((line) =>
    Array.isArray(line) && parseLine(line[0]) && Number.isSafeInteger(line[1]) && line[1] > 0 && line[1] <= 99
  ));
}

function unitPrice(product, size) {
  return product.price + sizeAdjustments.get(size);
}

function cartLineKey(id, size) {
  return size === 50 ? id : id + ":" + size;
}

let cart = readCart();

function cartCount() {
  return [...cart.values()].reduce((total, quantity) => total + quantity, 0);
}

function cartSubtotal() {
  return [...cart].reduce((total, [key, quantity]) => {
    const { product, size } = parseLine(key);
    return total + unitPrice(product, size) * quantity;
  }, 0);
}

function syncCartBadge() {
  const count = localeDigits(cartCount());
  for (const badge of $$("[data-cart-count]")) badge.textContent = count;
  for (const opening of $$("[data-cart-link]")) opening.setAttribute("aria-label", "سبد خرید، " + count + " کالا");
}

function updateCart(key, delta) {
  cart = readCart();
  const present = cart.get(key) ?? 0;
  const quantity = delta === null ? 0 : Math.min(99, Math.max(0, present + delta));
  if (quantity > 0) cart.set(key, quantity);
  else cart.delete(key);
  persist(cartStorage, [...cart]);
  syncCartBadge();
}

function updateTotals(shipping = 0) {
  const sub = cartSubtotal();
  for (const field of $$("[data-order-subtotal]")) field.textContent = money(sub);
  for (const field of $$("[data-order-shipping]")) field.textContent = money(shipping);
  for (const field of $$("[data-order-total]")) field.textContent = money(sub + shipping);
}

function setupNavigation() {
  const menu = $("#category-menu");
  const toggles = $$("[data-menu-toggle]");
  let opener;
  const setOpen = (open) => {
    menu.hidden = !open;
    for (const toggle of toggles) toggle.setAttribute("aria-expanded", String(open));
  };

  for (const toggle of toggles) {
    toggle.addEventListener("click", () => {
      opener = toggle;
      setOpen(menu.hidden);
    });
  }

  document.addEventListener("click", (event) => {
    if (!menu.hidden && !event.target.closest("#category-menu, [data-menu-toggle]")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menu.hidden) return;
    setOpen(false);
    opener?.focus();
  });
}

function setupDialogs() {
  for (const trigger of $$("[data-dialog-open]")) {
    trigger.addEventListener("click", () => {
      const dialog = document.getElementById(trigger.dataset.dialogOpen);
      if (dialog && !dialog.open) dialog.showModal();
    });
  }
  for (const dialog of $$("dialog")) {
    for (const closer of $$("[data-dialog-close]", dialog)) {
      closer.addEventListener("click", () => dialog.close());
    }
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }
}

function paginate({ cards, matches, list, navigation, size, requestedPage, onChange }) {
  const pageCount = Math.max(1, Math.ceil(matches.length / size));
  const active = Math.max(1, Math.min(pageCount, requestedPage || 1));
  const start = (active - 1) * size;
  const shown = new Set(matches.slice(start, start + size));
  list.append(...matches);
  for (const card of cards) card.hidden = !shown.has(card);

  const makeButton = (label, target, selected = false) => {
    const control = button(label);
    if (selected) control.setAttribute("aria-current", "page");
    control.disabled = target < 1 || target > pageCount;
    control.addEventListener("click", () => onChange(target));
    return control;
  };

  navigation.replaceChildren(
    makeButton("قبلی", active - 1),
    ...Array.from({ length: pageCount }, (_, n) => makeButton(localeDigits(n + 1), n + 1, n + 1 === active)),
    makeButton("بعدی", active + 1)
  );
  navigation.hidden = pageCount <= 1;
  return active;
}

function initializeListing() {
  const list = $("#listing-results");
  const cards = $$("[data-listing-card]", list);
  const status = $("[data-listing-status]");
  const filters = $("#listing-filters");
  const sort = $("#listing-sort");
  const navigation = $(".listing [data-pagination]");
  const panel = $("#filter-panel");
  const applied = $("[data-applied-filters]");
  const search = $("#product-query");
  const fields = ["gender", "brand", "scent", "size", "min", "max", "offer"];
  const params = new URL(location.href).searchParams;
  const query = params.get("q") ?? "";
  search.value = query;
  sort.value = params.get("sort") || "featured";
  if (!sort.value) sort.value = "featured";
  let active = Number(params.get("page")) || 1;

  function reflectFilters() {
    for (const field of $$("input", filters)) {
      if (field.type === "checkbox") field.checked = params.getAll(field.name).includes(field.value);
      else field.value = params.get(field.name) || "";
    }
  }

  function render(goToResults = false) {
    const gender = params.getAll("gender");
    const brand = params.getAll("brand");
    const scent = params.getAll("scent");
    const sizes = params.getAll("size").map(Number);
    const minimum = Number(params.get("min")) || 0;
    const maximum = Number(params.get("max")) || Infinity;
    const offer = params.get("offer") === "1";
    const words = normalizeText(query).split(/\s+/).filter(Boolean);

    const matching = cards.filter((card) => {
      const product = inventory.get(card.dataset.product);
      const searchable = normalizeText([product.name, product.english, product.brand,
        genderLabels[product.gender], scentLabels[product.scent]].join(" "));
      return (gender.length === 0 || gender.includes(product.gender)) &&
        (brand.length === 0 || brand.includes(product.brand)) &&
        (scent.length === 0 || scent.includes(product.scent)) &&
        (sizes.length === 0 || sizes.some((size) => product.sizes.includes(size))) &&
        product.price >= minimum && product.price <= maximum &&
        (!offer || specialOffers.has(product.id)) &&
        words.every((word) => searchable.includes(word));
    });

    const positions = (card) => Number(card.dataset.rank);
    const priceOf = (card) => inventory.get(card.dataset.product).price;
    const sorters = {
      featured: (a, b) => positions(a) - positions(b),
      newest: (a, b) => positions(b) - positions(a),
      popular: (a, b) => Number(specialOffers.has(b.dataset.product)) - Number(specialOffers.has(a.dataset.product)),
      "price-low": (a, b) => priceOf(a) - priceOf(b),
      "price-high": (a, b) => priceOf(b) - priceOf(a),
    };
    matching.sort(sorters[sort.value]);
    active = paginate({
      cards, matches: matching, list, navigation, size: mobile.matches ? 10 : 12, requestedPage: active,
      onChange(next) { active = next; render(true); }
    });

    status.textContent = localeDigits(matching.length) + " محصول" + (query ? " برای «" + query + "»" : "");
    $("[data-listing-empty]").hidden = matching.length > 0;
    const count = fields.reduce((total, name) => total + params.getAll(name).length, 0);
    const badge = $("[data-filter-count]");
    badge.textContent = localeDigits(count);
    badge.hidden = !count;
    applied.hidden = !count;
    applied.textContent = localeDigits(count) + " فیلتر فعال";
    for (const category of $$("[data-listing-category]")) {
      const key = category.dataset.listingCategory;
      const selected = key ? gender.length === 1 && gender.includes(key) : gender.length === 0;
      if (selected) category.setAttribute("aria-current", "true");
      else category.removeAttribute("aria-current");
    }

    if (sort.value === "featured") params.delete("sort");
    else params.set("sort", sort.value);
    if (active > 1) params.set("page", String(active));
    else params.delete("page");
    replaceQuery(params);
    if (goToResults) {
      status.setAttribute("tabindex", "-1");
      status.focus({ preventScroll: true });
      status.scrollIntoView({ behavior: motion() });
    }
  }

  sort.addEventListener("change", () => { active = 1; render(); });
  mobile.addEventListener("change", () => { active = 1; render(); });
  panel.addEventListener("close", reflectFilters);
  filters.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(filters);
    const min = String(form.get("min")).trim();
    const max = String(form.get("max")).trim();
    if (min && max && Number(max) < Number(min)) {
      filters.elements.max.setCustomValidity("حد بالای قیمت باید از حد پایین کمتر نباشد.");
      filters.elements.max.reportValidity();
      return;
    }
    for (const name of fields) {
      params.delete(name);
      for (const value of form.getAll(name)) if (String(value).trim()) params.append(name, value);
    }
    active = 1;
    render();
    panel.close();
  });
  filters.addEventListener("input", () => filters.elements.max.setCustomValidity(""));
  filters.addEventListener("reset", (event) => {
    event.preventDefault();
    for (const name of fields) params.delete(name);
    filters.elements.max.setCustomValidity("");
    reflectFilters();
    active = 1;
    render();
  });

  reflectFilters();
  render();
}

function readCollection(key) {
  const existing = stored(key, []);
  return Array.isArray(existing) ? existing : [];
}

function buildReview(entry) {
  const row = element("li");
  const meta = element("div", "", "review-list__metadata");
  meta.append(element("strong", entry.name));
  if (entry.rating) {
    const stars = element("span", "★".repeat(entry.rating) + "☆".repeat(5 - entry.rating), "review-stars");
    stars.setAttribute("aria-label", localeDigits(entry.rating) + " از ۵");
    meta.append(stars);
  } else if (entry.date && Number.isFinite(Date.parse(entry.date))) {
    meta.append(element("small", persianDate.format(new Date(entry.date))));
  }
  row.append(meta, element("p", entry.review));
  return row;
}

function setupCommentForm(form, key, productId, refresh) {
  for (const field of $$("input, textarea", form)) {
    field.addEventListener("input", () => field.setCustomValidity(""));
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = formValues(form);
    if (!values.name || !values.review) {
      const field = form.elements[!values.name ? "name" : "review"];
      field.setCustomValidity("لطفاً این قسمت را کامل کنید.");
      field.reportValidity();
      return;
    }
    const entry = { name: values.name, review: values.review, date: new Date().toISOString() };
    if (productId) {
      entry.product = productId();
      entry.rating = Number(values.rating);
    }
    const next = [entry, ...readCollection(key)].slice(0, 100);
    persist(key, next);
    refresh();
    form.reset();
    form.closest("dialog").close();
    announce("دیدگاه شما در این مرورگر ثبت شد.");
  });
}

function initializeProduct() {
  const form = $("#purchase-form");
  const params = new URL(location.href).searchParams;
  const stage = $(".pdp-gallery__stage");
  const sizes = $("[data-product-sizes]");
  const scents = $("[name='scent']", form).closest(".purchase-form__choices");
  const initialDescription = $("[data-product-description]").textContent;
  const purchaseStatus = $("[data-purchase-status]");
  const cartAction = $(".purchase-form__cart");
  const reviews = $("[data-product-reviews]");
  const examples = [
    { name: "دیدگاه نمونه", rating: 5, review: "برای انتخاب این رایحه از حجم کوچک شروع کردم و آن را در هوای خنک امتحان کردم." },
    { name: "دیدگاه نمونه", rating: 4, review: "رایحه پس از چند دقیقه تغییر می‌کند. پیشنهاد می‌کنم قبل از انتخاب حجم، آن را روی پوست امتحان کنید." },
    { name: "دیدگاه نمونه", rating: 5, review: "برای مقایسه رایحه‌های تلخ، توضیحات این صفحه به انتخاب من کمک کرد." },
  ];
  let product = inventory.get(params.get("product")) ?? inventory.get("givenchy");

  function choice(name, value, label, checked, art) {
    const item = element("label", "", "choice-pill");
    const input = element("input");
    input.type = "radio";
    input.name = name;
    input.value = String(value);
    input.checked = checked;
    item.append(input);
    if (art) item.append(photo(art));
    if (art) item.lastElementChild.className = "icon";
    item.append(element("span", label));
    return item;
  }

  function setView(view) {
    stage.dataset.view = view;
    for (const thumbnail of $$("[data-gallery-view]")) {
      thumbnail.setAttribute("aria-pressed", String(thumbnail.dataset.galleryView === view));
    }
  }

  function refreshReviews() {
    const entries = readCollection(reviewsStorage).filter((entry) =>
      entry?.product === product.id && Number.isInteger(entry.rating) && entry.rating >= 1 && entry.rating <= 5
    );
    if (product.id === "givenchy") entries.push(...examples);
    reviews.replaceChildren(...entries.map(buildReview));
    $("[data-review-empty]").hidden = entries.length > 0;
    $("[data-review-count]").textContent = localeDigits(entries.length) + " دیدگاه";
    $("[data-review-average]").textContent = entries.length
      ? localeDigits(Math.round(entries.reduce((total, entry) => total + entry.rating, 0) * 10 / entries.length) / 10)
      : "–";
    for (const meter of $$("[data-review-rating]")) {
      meter.value = entries.length
        ? entries.filter((entry) => entry.rating === Number(meter.dataset.reviewRating)).length / entries.length
        : 0;
    }
  }

  function refreshPrice() {
    const chosen = Number(form.elements.size.value);
    $("[data-product-price]").textContent = localeDigits(unitPrice(product, chosen));
    $("[data-spec-size]").textContent = volume(chosen);
  }

  function selectProduct(next, preferredSize) {
    product = next;
    $("[data-product-name]").textContent = product.name;
    $("[data-product-english]").textContent = product.english;
    $("[data-product-brand]").textContent = product.brand;
    $("[data-product-gender]").textContent = genderLabels[product.gender];
    $("[data-spec-scent]").textContent = scentLabels[product.scent];
    $("[data-product-original]").hidden = !product.original;
    $("[data-product-description]").textContent = product.id === "givenchy"
      ? initialDescription
      : product.name + " با رایحه‌ی " + scentLabels[product.scent] + " عرضه می‌شود. حجم دلخواه را برای مشاهده قیمت و افزودن به سبد خرید انتخاب کنید.";

    for (const image of $$("[data-product-photo]")) {
      image.src = "assets/" + product.photo;
      if (image.alt) image.alt = product.name;
    }
    const selectedSize = product.sizes.includes(preferredSize) ? preferredSize : 50;
    sizes.replaceChildren(...product.sizes.map((size) => choice("size", size, volume(size), size === selectedSize)));
    scents.replaceChildren(...Object.entries(scentLabels).map(([id, label]) =>
      choice("scent", id, label, product.scent === id, "icon-scent-" + (id === "cool" ? "fresh" : id) + ".svg")
    ));
    document.title = product.name + " | عطر جیواز";
    purchaseStatus.hidden = true;
    cartAction.hidden = true;
    setView("full");
    refreshPrice();
    refreshReviews();
  }

  form.addEventListener("change", (event) => {
    if (event.target.name === "scent") {
      const next = products.find((item) => item.scent === event.target.value);
      const preferredSize = Number(form.elements.size.value);
      selectProduct(next, preferredSize);
      params.set("product", next.id);
      params.set("size", form.elements.size.value);
      replaceQuery(params);
      form.querySelector('input[name="scent"]:checked').focus({ preventScroll: true });
    } else {
      refreshPrice();
      params.set("size", form.elements.size.value);
      replaceQuery(params);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const key = cartLineKey(product.id, Number(form.elements.size.value));
    updateCart(key, 1);
    purchaseStatus.textContent = product.name + " به سبد خرید اضافه شد.";
    purchaseStatus.hidden = false;
    cartAction.hidden = false;
  });

  for (const thumbnail of $$("[data-gallery-view]")) {
    thumbnail.addEventListener("click", () => setView(thumbnail.dataset.galleryView));
  }
  const tabs = $$("[data-section-tabs] a");
  function highlightTab() {
    const current = tabs.find((tab) => tab.hash === location.hash) ?? tabs[0];
    for (const tab of tabs) {
      if (tab === current) tab.setAttribute("aria-current", "location");
      else tab.removeAttribute("aria-current");
    }
  }
  window.addEventListener("hashchange", highlightTab);
  highlightTab();
  setupCommentForm($("#review-form"), reviewsStorage, () => product.id, refreshReviews);
  selectProduct(product, Number(params.get("size")) || 50);
}

function cartItem(key, quantity, compact) {
  const { product, size } = parseLine(key);
  const row = element("li", "", compact ? "cart-items__line cart-items__line--summary" : "cart-items__line");
  const reference = link("pdp.html?product=" + product.id + "&size=" + size, "", "cart-items__product");
  const text = element("div");
  text.append(element("strong", product.name), element("small", volume(size) + (compact ? " × " + localeDigits(quantity) : "")));
  reference.append(photo(product.photo), text);
  row.append(reference);

  if (!compact) {
    const controls = element("div", "", "cart-items__quantity");
    const quantityLabel = element("output", localeDigits(quantity));
    quantityLabel.setAttribute("aria-label", "تعداد " + product.name);
    const add = button("+");
    add.setAttribute("aria-label", "افزایش تعداد " + product.name);
    const subtract = button("−");
    subtract.setAttribute("aria-label", "کاهش تعداد " + product.name);
    add.dataset.cartAction = "add";
    subtract.dataset.cartAction = "subtract";
    add.dataset.cartKey = subtract.dataset.cartKey = key;
    add.disabled = quantity >= 99;
    controls.append(add, quantityLabel, subtract);
    row.append(controls);
  }

  const amount = element("div", "", "cart-items__amount");
  const formatted = element(compact ? "small" : "strong", money(unitPrice(product, size) * quantity));
  amount.append(formatted);
  if (!compact) {
    const remove = button("حذف", "cart-items__remove");
    remove.dataset.cartAction = "remove";
    remove.dataset.cartKey = key;
    remove.setAttribute("aria-label", "حذف " + product.name);
    amount.append(remove);
  }
  row.append(amount);
  return row;
}

function renderCartItems(list, compact = false) {
  list.replaceChildren(...[...cart].map(([key, quantity]) => cartItem(key, quantity, compact)));
}

function initializeCart() {
  const list = $("[data-cart-items]");
  const empty = $("[data-cart-empty]");
  const checkout = $("[data-checkout-link]");
  const itemHeader = $(".cart-items__head");
  const label = $("[data-cart-label]");

  function render() {
    renderCartItems(list);
    const noItems = cart.size === 0;
    empty.hidden = !noItems;
    itemHeader.hidden = noItems;
    checkout.hidden = noItems;
    label.textContent = localeDigits(cartCount()) + " کالا";
    updateTotals();
  }

  list.addEventListener("click", (event) => {
    const control = event.target.closest("[data-cart-action]");
    if (!control) return;
    const { cartAction: action, cartKey: key } = control.dataset;
    const deltas = { add: 1, subtract: -1, remove: null };
    updateCart(key, deltas[action]);
    render();
    const replacement = $$("[data-cart-action]", list).find((item) =>
      item.dataset.cartAction === action && item.dataset.cartKey === key
    );
    (replacement ?? (cart.size ? $("[data-cart-action]", list) : $("a", empty)))?.focus({ preventScroll: true });
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== cartStorage) return;
    cart = readCart();
    render();
  });
  render();
}

function specRows(entries) {
  return entries.map(([label, value]) => {
    const row = element("div");
    row.append(element("dt", label), element("dd", value || "—"));
    return row;
  });
}

function initializeCheckout() {
  const form = $("#checkout-form");
  const list = $("[data-cart-items]");
  const fields = $("[data-shipping-fields]");
  const review = $("[data-order-review]");
  const columns = $("[data-checkout-columns]");
  const result = $("[data-checkout-result]");
  const empty = $("[data-checkout-empty]");
  const stepItems = $$(".checkout-steps li");
  const params = new URL(location.href).searchParams;
  let reviewedCart = "";

  function setStep(index) {
    for (const [position, step] of stepItems.entries()) {
      if (position === index) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    }
  }

  function render() {
    const noItems = cart.size === 0;
    renderCartItems(list, true);
    columns.hidden = noItems;
    empty.hidden = !noItems;
    updateTotals(shippingRates[form.elements.shipping.value] ?? 0);
  }

  function showResult(order) {
    columns.hidden = true;
    empty.hidden = true;
    result.hidden = false;
    $("[data-order-number]").textContent = "شماره سفارش " + order.id;
    setStep(2);
    $("#result-title").focus({ preventScroll: true });
    result.scrollIntoView({ behavior: motion() });
  }

  const requestedOrder = params.get("order") || new URLSearchParams(location.hash.slice(1)).get("order");
  const completedOrder = readCollection(ordersStorage).find((order) => order?.id === requestedOrder);
  if (completedOrder) {
    showResult(completedOrder);
    return;
  }
  inputsFromRecord(form, stored(profileStorage, {}));
  inputsFromRecord(form, stored(addressStorage, {}));

  form.addEventListener("change", (event) => {
    if (event.target.name === "shipping") updateTotals(shippingRates[event.target.value]);
  });

  $("[data-edit-shipping]").addEventListener("click", () => {
    fields.hidden = false;
    review.hidden = true;
    form.elements.name.focus({ preventScroll: true });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = formValues(form);
    if (!values.name || !values.city || !values.province || !values.address || !cart.size) return;

    if (review.hidden) {
      reviewedCart = JSON.stringify([...cart]);
      $("[data-shipping-summary]").replaceChildren(...specRows([
        ["تحویل گیرنده", values.name], ["شماره تماس", values.phone],
        ["نشانی", values.province + "، " + values.city + "، " + values.address],
        ["کد پستی", values.postal], ["روش ارسال", values.shipping === "express" ? "ارسال سریع" : "ارسال استاندارد"]
      ]));
      fields.hidden = true;
      review.hidden = false;
      review.querySelector("button").focus({ preventScroll: true });
      return;
    }

    cart = readCart();
    if (reviewedCart !== JSON.stringify([...cart])) {
      $("[data-checkout-status]").textContent = "سبد خرید تغییر کرده است. لطفاً سفارش را دوباره مرور کنید.";
      fields.hidden = false;
      review.hidden = true;
      render();
      return;
    }

    const order = {
      id: "JW-" + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      status: "processing",
      items: [...cart],
      total: cartSubtotal() + (shippingRates[values.shipping] ?? 0),
    };
    persist(ordersStorage, [order, ...readCollection(ordersStorage)].slice(0, 50));
    cart.clear();
    persist(cartStorage, []);
    syncCartBadge();
    params.set("order", order.id);
    if (!replaceQuery(params)) history.replaceState(null, "", "#order=" + encodeURIComponent(order.id));
    showResult(order);
  });
  render();
}

function initializeProfile() {
  const sections = $$("[data-profile-section]");
  const links = $$("[data-profile-tab]");
  const orders = $("[data-profile-orders]");
  const orderFilters = $$("[data-order-filter]");
  let filter = "";

  function orderDetails(order) {
    const row = element("li");
    const details = element("details");
    const summary = element("summary", order.id + " · " + statusLabels[order.status] + " · " + money(order.total));
    const itemList = element("ul");
    for (const [key, quantity] of order.items) {
      const item = parseLine(key);
      if (!item) continue;
      const { product, size } = item;
      const line = element("li");
      line.append(link("pdp.html?product=" + product.id + "&size=" + size, product.name + " · " + volume(size) + " × " + localeDigits(quantity)));
      itemList.append(line);
    }
    details.append(summary, itemList);
    row.append(details);
    return row;
  }

  function renderOrders() {
    const collection = readCollection(ordersStorage).filter((order) => statusLabels[order?.status] && Array.isArray(order.items));
    const shown = collection.filter((order) => !filter || order.status === filter);
    orders.replaceChildren(...shown.map(orderDetails));
    $("[data-orders-empty]").hidden = shown.length > 0;
    for (const count of $$("[data-count-status]")) {
      count.textContent = localeDigits(collection.filter((order) => order.status === count.dataset.countStatus).length);
    }
    for (const control of orderFilters) {
      control.setAttribute("aria-pressed", String(control.dataset.orderFilter === filter));
    }
    const notices = $("[data-profile-notices]");
    notices.replaceChildren(...collection.map((order) => {
      const item = element("li", "سفارش " + order.id + " · " + statusLabels[order.status]);
      return item;
    }));
    $("[data-notices-empty]").hidden = collection.length > 0;
  }

  function renderAccount() {
    const information = stored(profileStorage, {});
    const address = stored(addressStorage, {});
    const draft = stored(draftStorage, null);
    $("[data-profile-name]").textContent = information?.name || "کاربر جیواز";
    $("[data-profile-summary]").replaceChildren(...specRows([
      ["نام و نام خانوادگی", information?.name], ["شماره تماس", information?.phone], ["ایمیل", information?.email]
    ]));
    $("[data-profile-address]").textContent = address?.address
      ? [address.province, address.city, address.address].filter(Boolean).join("، ")
      : "هنوز آدرسی ثبت نشده است.";
    $("[data-profile-messages]").textContent = draft?.subject
      ? "پیش‌نویس شما: " + draft.subject
      : "پیامی ثبت نشده است.";
  }

  function activateSection(scroll = false) {
    const section = sections.find((item) => "#" + item.id === location.hash) ?? sections[0];
    for (const item of sections) item.hidden = item !== section;
    for (const item of links) {
      if (item.hash === "#" + section.id) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    }
    if (mobile.matches && scroll) section.scrollIntoView({ behavior: motion() });
  }

  for (const control of [...orderFilters, ...$$("[data-open-orders]")]) {
    control.addEventListener("click", () => {
      filter = control.dataset.orderFilter ?? control.dataset.openOrders;
      renderOrders();
    });
  }

  for (const form of $$("[data-profile-form]")) {
    const key = form.dataset.profileForm === "address" ? addressStorage : profileStorage;
    inputsFromRecord(form, stored(key, {}));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const saved = persist(key, formValues(form));
      $(".store-form__status", form).textContent = saved ? "اطلاعات در این مرورگر ذخیره شد." : "اطلاعات برای این صفحه به‌روزرسانی شد.";
      renderAccount();
    });
  }
  window.addEventListener("hashchange", () => activateSection(true));
  window.addEventListener("storage", (event) => {
    if (event.key === ordersStorage) renderOrders();
  });
  renderAccount();
  renderOrders();
  activateSection(Boolean(location.hash));
}

function initializeBlog() {
  const list = $("#blog-results");
  const navigation = $(".blog-posts [data-pagination]");
  const cards = $$("[data-blog-card]", list);
  const params = new URL(location.href).searchParams;
  const category = params.get("topic") ?? "";
  let active = Number(params.get("page")) || 1;

  function render(scroll = false) {
    const matches = cards.filter((card) => !category || card.dataset.blogTopic === category);
    active = paginate({
      cards, matches, list, navigation, size: mobile.matches ? 4 : 12,
      requestedPage: active, onChange(next) { active = next; render(true); }
    });
    $("[data-blog-empty]").hidden = matches.length > 0;
    if (active > 1) params.set("page", String(active));
    else params.delete("page");
    replaceQuery(params);
    if (scroll) {
      const heading = $("#blog-posts-title");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ behavior: motion() });
    }
  }

  for (const topic of $$("[data-blog-filter]")) {
    if (topic.dataset.blogFilter === category) topic.setAttribute("aria-current", "true");
  }
  mobile.addEventListener("change", () => { active = 1; render(); });
  render();
}

function initializeArticle() {
  const list = $("[data-article-comments]");
  function render() {
    const comments = readCollection(articleCommentsStorage).filter((entry) => entry?.name && entry.review);
    list.replaceChildren(...comments.map(buildReview));
    $("[data-article-empty]").hidden = comments.length > 0;
  }
  setupCommentForm($("#article-comment-form"), articleCommentsStorage, null, render);
  render();
}

function initializeContact() {
  const form = $("#contact-form");
  inputsFromRecord(form, stored(draftStorage, {}));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const saved = persist(draftStorage, formValues(form));
    $("[data-contact-status]").textContent = saved
      ? "پیش‌نویس پیام در این مرورگر ذخیره شد."
      : "پیش‌نویس تا زمانی که این صفحه باز است در دسترس است.";
  });
}

function initializeHome() {
  function centerSlide(track, slide, behavior = "instant") {
    const viewport = track.getBoundingClientRect();
    const item = slide.getBoundingClientRect();
    const delta = item.left + item.width / 2 - viewport.left - viewport.width / 2;
    track.scrollTo({ left: track.scrollLeft + delta, behavior });
  }

  const hero = document.querySelector("[data-hero]");
  const heroTrack = hero.querySelector("[data-carousel-track]");
  const heroSlides = [...heroTrack.children];

  centerSlide(heroTrack, hero.querySelector("[data-featured-slide]"));

  function moveHero(step) {
    const viewport = heroTrack.getBoundingClientRect();
    const midpoint = viewport.left + viewport.width / 2;
    const index = heroSlides.findIndex((slide) => {
      const { left, right } = slide.getBoundingClientRect();
      return midpoint >= left && midpoint <= right;
    });
    const nextIndex = (Math.max(0, index) - step + heroSlides.length) % heroSlides.length;
    centerSlide(heroTrack, heroSlides[nextIndex], motion());
  }

  for (const button of hero.querySelectorAll("[data-carousel-step]")) {
    button.addEventListener("click", () => moveHero(Number(button.dataset.carouselStep)));
  }

  heroTrack.addEventListener("keydown", (event) => {
    if (event.target !== heroTrack || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    moveHero(event.key === "ArrowLeft" ? 1 : -1);
  });

  function updateProgress(track, bar, position) {
    if (!bar || bar.getBoundingClientRect().width === 0) return;

    const overflow = track.scrollWidth - track.clientWidth;
    const progress = overflow > 1 ? Math.abs(track.scrollLeft) / overflow : (position ?? 0);
    const segment = bar.firstElementChild.getBoundingClientRect().width / bar.clientWidth;
    bar.style.setProperty("--progress", (Math.min(progress, 1) * (1 - segment) * 100) + "%");
  }

  function trackChildren(track) {
    return [...track.children].filter((card) => !card.hidden);
  }

  for (const strip of document.querySelectorAll("[data-product-strip]")) {
    const track = strip.querySelector("[data-carousel-track]");
    const cards = [...track.children];
    const bar = strip.querySelector(".progress-bar");
    const steps = [...strip.querySelectorAll("[data-carousel-step]")];
    const filters = [...strip.querySelectorAll("[data-gender-filter]")];

    track.addEventListener("scroll", () => updateProgress(track, bar), { passive: true });

    for (const button of steps) {
      button.addEventListener("click", () => {
        const visibleCards = trackChildren(track);
        if (visibleCards.length < 2) return;

        const step = Number(button.dataset.carouselStep);
        const overflow = track.scrollWidth - track.clientWidth;
        if (overflow > 1) {
          const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
          const width = visibleCards[0].getBoundingClientRect().width + gap;
          const edge = step > 0 ? Math.abs(track.scrollLeft) >= overflow - 1 : track.scrollLeft >= -1;
          if (edge) {
            track.scrollTo({ left: step > 0 ? 0 : -overflow, behavior: motion() });
          } else {
            track.scrollBy({ left: -step * width, behavior: motion() });
          }
          return;
        }

        if (step > 0) track.append(visibleCards[0]);
        else track.prepend(visibleCards.at(-1));
        const first = trackChildren(track)[0];
        updateProgress(track, bar, cards.indexOf(first) / (cards.length - 1));
      });
    }

    for (const button of filters) {
      button.addEventListener("click", () => {
        const gender = button.dataset.genderFilter;
        for (const filter of filters) filter.setAttribute("aria-pressed", String(filter === button));
        track.append(...cards);
        for (const card of cards) card.hidden = card.dataset.gender !== gender;
        for (const control of steps) control.disabled = trackChildren(track).length < 2;
        track.scrollTo({ left: 0, behavior: "instant" });
        updateProgress(track, bar);
      });
    }
  }

  const scents = document.querySelector(".scents");
  const scentTrack = scents.querySelector("[data-carousel-track]");
  const scentBar = scents.querySelector(".progress-bar");
  let scentStart;

  function positionScents() {
    if (mobile.matches) {
      centerSlide(scentTrack, scentTrack.querySelector(".scent-card--featured"));
    } else {
      scentTrack.scrollTo({ left: -(scentTrack.scrollWidth - scentTrack.clientWidth) / 2, behavior: "instant" });
    }
    scentStart = scentTrack.scrollLeft;
    scentBar.style.removeProperty("--progress");
  }

  positionScents();
  mobile.addEventListener("change", positionScents);
  scentTrack.addEventListener("scroll", () => {
    if (Math.abs(scentTrack.scrollLeft - scentStart) < 1) scentBar.style.removeProperty("--progress");
    else updateProgress(scentTrack, scentBar);
  }, { passive: true });
}

setupNavigation();
setupDialogs();
syncCartBadge();
window.addEventListener("storage", (event) => {
  if (event.key === cartStorage) {
    cart = readCart();
    syncCartBadge();
  }
});

const initialize = {
  home: initializeHome, plp: initializeListing, pdp: initializeProduct, cart: initializeCart,
  checkout: initializeCheckout, profile: initializeProfile, blog: initializeBlog,
  article: initializeArticle, contact: initializeContact,
};
initialize[page]?.();

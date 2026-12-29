const intakeStep = document.getElementById("step-intake");
const lyricsStep = document.getElementById("step-lyrics");
const doneStep = document.getElementById("step-done");

const intakeForm = document.getElementById("intake-form");
const btnGenerate = document.getElementById("btn-generate");
const btnBack = document.getElementById("btn-back");
const btnCheckout = document.getElementById("btn-checkout");
const lyricsBox = document.getElementById("lyrics-box");

let currentPayload = {};

function showStep(stepEl) {
  [intakeStep, lyricsStep, doneStep].forEach((el) => el.classList.add("hidden"));
  stepEl.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

intakeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  btnGenerate.disabled = true;
  btnGenerate.textContent = "Writing your lyrics...";

  currentPayload = {
    recipient: document.getElementById("recipient").value.trim(),
    relationship: document.getElementById("relationship").value.trim(),
    occasion: document.getElementById("occasion").value,
    genre: document.getElementById("genre").value,
    memories: document.getElementById("memories").value.trim(),
    email: document.getElementById("email").value.trim(),
  };

  try {
    const res = await fetch("/api/lyrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentPayload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not generate lyrics.");

    lyricsBox.value = data.lyrics;
    showStep(lyricsStep);
  } catch (err) {
    alert(err.message);
  } finally {
    btnGenerate.disabled = false;
    btnGenerate.textContent = "Write Custom Lyrics →";
  }
});

btnBack.addEventListener("click", () => showStep(intakeStep));

btnCheckout.addEventListener("click", async () => {
  btnCheckout.disabled = true;
  btnCheckout.textContent = "Opening Paystack...";

  try {
    const res = await fetch("/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...currentPayload,
        lyrics: lyricsBox.value.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Checkout failed.");

    // Redirect to Paystack hosted checkout
    window.location.href = data.authorization_url;
  } catch (err) {
    alert(err.message);
    btnCheckout.disabled = false;
    btnCheckout.textContent = "Unlock Full Song — ₦15,000";
  }
});

console.log("START")

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function extractEmails() {
    let emails = "";
    let emls = document.querySelectorAll(".company-profile-email");
    if (emls) {
        emls.forEach(item => {
            emails = emails + "|" + item.innerText;
        })
    }
    return emails;
}

function extractCompanyName() {
    return document.querySelector(".company-name").innerText;
}

async function extractWebsites() {
    let websites = "";
    let websiteButton = document.querySelector('.website-button');
    websiteButton.click();
    await sleep(2000);
    websites = document.querySelector('.website-button').innerText;
    return websites;
}

async function extractTelephones() {
    let telephones = "";
    let telephonesButton = document.querySelector('.phone-button');
    telephonesButton.click();
    await sleep(2000);
    telephones = document.querySelector('.copy-button').getAttribute("href");
    return telephones;
}

function extractCrefoData() {
    let geschaeftsfuehrung = "";
    let vertrieb = "";
    let marketing = "";
    let einkauf = "";
    let technischeLeitung = "";

    // Find the Ansprechpartner section
    const headings = document.querySelectorAll('.heading');
    let ansprechpartnerElement = null;
    for (let heading of headings) {
        if (heading.textContent.includes('Ansprechpartner')) {
            ansprechpartnerElement = heading.closest('.mt-4');
            break;
        }
    }

    if (ansprechpartnerElement) {
        const contacts = ansprechpartnerElement.querySelectorAll('.contacts .flex-col');
        contacts.forEach(contact => {
            const span = contact.querySelector('span');
            const name = contact.querySelector('.name');
            if (span && name) {
                const role = span.textContent.trim();
                const personName = name.textContent.trim();
                if (role === 'Geschäftsführung') {
                    geschaeftsfuehrung += (geschaeftsfuehrung ? ' | ' : '') + personName;
                } else if (role === 'Vertrieb') {
                    vertrieb += (vertrieb ? ' | ' : '') + personName;
                } else if (role === 'Marketing') {
                    marketing += (marketing ? ' | ' : '') + personName;
                } else if (role === 'Einkauf') {
                    einkauf += (einkauf ? ' | ' : '') + personName;
                } else if (role === 'Technische Leitung') {
                    technischeLeitung += (technischeLeitung ? ' | ' : '') + personName;
                }
            }
        });
    }

    return {
        managingDirectors: "Not found",
        owners: "Not found",
        companyName: "Not found",
        geschaeftsfuehrung: geschaeftsfuehrung || "Not found",
        vertrieb: vertrieb || "Not found",
        marketing: marketing || "Not found",
        einkauf: einkauf || "Not found",
        technischeLeitung: technischeLeitung || "Not found"
    };
}

async function main() {
    let emails = extractEmails();
    let companyName = extractCompanyName();
    let websites = await extractWebsites();
    let telephones = await extractTelephones();
    let crefoData = extractCrefoData();

    let dataObj = {
        emails,
        websites,
        telephones,
        comanyname: companyName || crefoData.companyName,
        managingDirectors: crefoData.managingDirectors,
        owners: crefoData.owners,
        geschaeftsfuehrung: crefoData.geschaeftsfuehrung,
        vertrieb: crefoData.vertrieb,
        marketing: crefoData.marketing,
        einkauf: crefoData.einkauf,
        technischeLeitung: crefoData.technischeLeitung
    };

    chrome.storage.local.get("mtwData", (responseFromStorage) => {
        let mtwData = responseFromStorage.mtwData || [];
        mtwData.push(dataObj);
        chrome.storage.local.set({ mtwData: mtwData });
    });
}


main();


console.log("END")
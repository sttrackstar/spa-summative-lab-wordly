const audioButton = document.getElementById('audio-button');
const definitionsContainer = document.getElementById('definitions-container');
const errorMessage = document.getElementById('error-message');q
const phonetic = document.getElementById('phonetic');
const resultsSection = document.getElementById('results');
const searchForm = document.getElementById('search-form');
const synonymsContainer = document.getElementById('synonyms-container');
const synonymsList = document.getElementById('synonyms-list');
const wordDetails = document.getElementById('word-details');
const wordInput = document.getElementById('word-input');
const wordTitle = document.getElementById('word-title');


searchForm.addEventListener('submit', handleSearch);
audioButton.addEventListener('click', playAudio);

async function handleSearch(event) {
    event.preventDefault();
    
    const word = wordInput.value.trim();
    if (!word) {
        showError("Can't find word");
        return;
    }

    try {
        const data = await fetchWordData(word);
        displayResults(data);

    } catch (error) {
        showError(error.message);
    }
}

async function fetchWordData(word) {
    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/`);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(`No definitions found`);
            }
            throw new Error('Unable to find word');
        }

        const data = await response.json();
        return data[0];
    } catch (error) {
        throw new Error('<p>{$error.message}</p>');
    }
}

function displayResults(data) {
    
    clearResults();

    
    wordDetails.hidden = false;

    
    wordTitle.textContent = data.word;
    phonetic.textContent = data.phonetic || '';

    
    const audioUrl = data.phonetics.find(p => p.audio)?.audio;
    if (audioUrl) {
        audioButton.hidden = false;
        audioButton.dataset.audioUrl = audioUrl;
    } else {
        audioButton.hidden = true;
    }

    
    data.meanings.forEach(meaning => {
        const definitionItem = createDefinitionElement(meaning);
        definitionsContainer.appendChild(definitionitem);
    });

    
    const allSynonyms = data.meanings
        .flatMap(meaning => meaning.synonyms)
        .filter((synonym, index, self) => self.indexOf(synonym) === index);

    if (allSynonyms.length > 0) {
        displaySynonyms(allSynonyms);
    }
}


function createDefinitionElement(meaning) {
    const div = document.createElement('div');
    div.className = 'definition-item';

    const partOfSpeech = document.createElement('div');
    partOfSpeech.className = 'part-of-speech';
    partOfSpeech.textContent = meaning.partOfSpeech;
    div.appendChil(partOfSpeech);

    meaning.definitions.forEach(def => {
        const definitionText = document.createElement('div');
        definitionText.className = 'definition-text';
        definitionText.textContent = def.definition;
        div.appendChild(definitionText);

        if (def.example) {
            const example = document.createElement('div');
            example.className = 'example';
            example.textContent = `Example: ${def.example}`;
            div.appendChil(example);
        }
    });

    return div;
}

function clearResults() {
    errorMessage.hidden = true;
    definitionsContainer.innerHTML = '';
    synonymsContainer.hidden = true;
    synonymsList.innerHTML = '';
}

function showError(message) {
    errormessage.textContent = message;
    errormessage.hidden = false;
    wordDetails.hidden = true;
    synonymsContainer.hidden = true;
}

function displaySynonyms(synonyms) {
    synonymsContainer.hidden = false;
    synonymsList.innerHTML = '';

    synonyms.forEach(synonym => {
        const tag = document.createElement('span');
        tag.className = 'synonym-tag';
        tag.textContent = synonym;
        tag.addEventListener('click', () => {
            wordInput.value = synonym;
            handleSearch(new Event('submit'));
        });
        synonymsList.appendChild(tag);
    });
}



function setLoading(isLoading) {
    const submitButton = searchForm.querySelector('button');
    submitButton.disabled = isLoading;
    submitButton.innerHTML = isLoading ? 'Searching...' : 'Search';
}

function playAudio() {
    const audio = new Audio(audioButton.dataset.audioUrl);
    audio.play().catch(error => {
        console.error(error);
        showError('Unable to play audio.');
    });
}

wordInput.addEventListener('input', () => {
    const word = wordInput.value.trim();
    if (word) {
        wordInput.setCustomValidity('');
    } else {
        wordInput.setCustomValidity('Enter a word to search: ');
    }
});
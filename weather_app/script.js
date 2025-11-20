
updateDailyForecastDefault();
updateHourlyForecastDefault();

//search Box element
const searchBox = document.getElementById('city');
// button element
const searchBtn = document.getElementById('city-search-btn');

// Element to update 
const cityName = document.getElementById("city-name"); 
const mainTemperature = document.getElementById("main-temp-text");
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');
const precipitation = document.getElementById('precipitation');

// image mapping

const weatherCodes = [0,1,2,3,4,5,6,7,8,9];
const weatherIcons = [
    'assets/images/icon-sunny.webp',
    'assets/images/icon-sunny.webp',
    'assets/images/icon-partly-cloudy.webp',
    'assets/images/icon-overcast.webp',
    'assets/images/icon-fog.webp',
    'assets/images/icon-drizzle.webp',
    'assets/images/icon-rain.webp',
    'assets/images/icon-snow.webp',
    'assets/images/icon-rain.webp',
    'assets/images/icon-storm.webp'
];

// Variables

let dailyWeatherData;


// Event Listeners

document.addEventListener('load',()=>{
    //default containers
    updateDailyForecastDefault();
    updateHourlyForecastDefault();
});

searchBox.addEventListener('change',()=>{
    
});


function getAndUpdateWeatherData(){

    let input = document.getElementById('city').value;

    // if(input === '') 
    let arr = input.split(",");
    const city = arr[0];
    const country = arr[1];
    
    const api_ninjas_key = "E1zGqRyhckjqNyi293kkMg==osqXUtf3RYdYoIVY";
    const geo_location_url = `https://api.api-ninjas.com/v1/geocoding?city=${city}&country=${country}`;
    
    
    // API call for fetch Geo-Location
    fetch(geo_location_url,{
        headers : {
            "X-Api-Key" : api_ninjas_key,
        }
    })
    .then(response => response.json())
    .then(locationData =>{
        console.error("Location data received!");
        console.log(locationData);  
        
        const [{latitude,longitude}] = locationData;
        
        // API call to get date details

        fetch(`https://api.api-ninjas.com/v1/worldtime?lat=${latitude}&lon=${longitude}`,{
            headers :{
                'X-Api-Key' : api_ninjas_key
            }
        }) 
        .then(response => response.json())
        .then(dayData => {
            console.error("Day data received!");
            console.log(dayData);
            updateDayDetails(dayData);
            updateDailyForecastInfo(dailyWeatherData,dayData['day_of_week']);
        }).catch(ex =>{
            console.log(`Failed to get Date data!`,ex);
        });



        const weather_url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=weather_code,is_day,temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,windspeed_10m,winddirection_10m&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation,rain,weather_code,cloudcover,windspeed_10m,winddirection_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,windspeed_10m_max&timezone=auto`;
        
        // API call for fetching Weather data
        fetch(weather_url)
        .then(res => res.json())
        .then(weatherData =>{
        console.error("Weather data received!");
            console.log(weatherData);    
            
            const locationDetails = locationData[0];
            const cityVal = locationDetails["name"];
            const countryVal = locationDetails['country'];
            const cityAndCountry = `${cityVal}, ${countryVal}`
            
            updateElement(cityName,cityAndCountry);
            // updateDate();   

            for(let key in weatherData){
                if(key === 'current'){                  
                    updateWeatherIcon(weatherData[key]);
                    updateCurrentTemperature(weatherData[key]);
                    updateFeelsLike(weatherData[key]);
                    updateHumidity(weatherData[key]);
                    updateWindSpeed(weatherData[key]);
                    updatePrecipitation(weatherData[key]);
                }
                if(key === 'daily'){
                    dailyWeatherData = weatherData[key];
                }
            }
       }).catch(ex => {
        console.error(`Exception Occurred in Weather Fetch... \n ${ex}`);
        displayError(`Weather Data not available for the given city!`);
        alert(`Weather Data not available for the given city!`);
    });
    
}).catch(ex =>{
    console.error(`Error Occured in Geo-Location Fetch... \n ${ex}`);
    displayError(`Please Enter the city name correctly!`);
    });  
}

// function to notify the Error
function displayError(message){
    searchBox.value = '';
    const errorElement = document.createElement('p');
    document.getElementById('error').appendChild(errorElement);
    errorElement.style.color = 'rgba(255, 38, 0, 1)';
    errorElement.style.textAlign = 'center';
    errorElement.style.fontSize = '1rem';
    errorElement.innerText = message; 
}

//function to update single Value
function updateElement(element,value){    
    element.innerText = value;
}
//function to update multiple Value
function updateMultipleValues(element,firstValue,secondValue){
    element.innerText = `${firstValue}, ${secondValue}`;
}

// Functions to update day info
function updateDate(){
    const date = document.getElementById('date');
    const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const months = ["Jan","Feb","Mar","Apr","May","June","Jul","Aug","Sep","Oct","Nov","Dec"];
    const currDate = new Date();
    date.innerText = `${days[currDate.getDay()]}, ${months[currDate.getMonth()]} ${currDate.getDate()}, ${currDate.getFullYear()}`;
}
function updateDayDetails(json){
    const months = ["Jan","Feb","Mar","Apr","May","June","Jul","Aug","Sep","Oct","Nov","Dec"];
    date.innerText = `${json['day_of_week']}, ${months[json['month']-1]} ${json['day']}, ${json['year']}`;
}

function updateWeatherIcon(json){
    const isDay = json['is_day'];
    for(let key in json){
        if(key === 'weather_code'){
            const codeStr = json[key]+'';
            const code = Number(codeStr[0]);
            if(!isDay && (code==0||code==1 || code==2 || code==3)){
                const mainWeatherLogo = document.getElementById('temp_logo');
                mainWeatherLogo.setAttribute('src','assets/images/moon.webp');
            }
            else{
                const mainWeatherLogo = document.getElementById('temp_logo');
                mainWeatherLogo.setAttribute('src',weatherIcons[weatherCodes.indexOf(code)]);
            }
        }
    }
}

function updateCurrentTemperature(json){
    for(let key in json){
        if(key === 'temperature_2m'){
            updateElement(mainTemperature,`${json[key]} °C`);
        }
    }
}

function updateFeelsLike(json){
    for(let key in json){
        if(key === 'apparent_temperature'){
            updateElement(feelsLike,`${json[key]} °C`);
        }
    }
}

function updateHumidity(json){
    for(let key in json){
        if(key === 'relative_humidity_2m'){
            updateElement(humidity,`${json[key]}%`);
        }
    }
}

function updateWindSpeed(json){
    for(let key in json){
        if(key === 'windspeed_10m'){
            updateElement(windSpeed,`${json[key]} km/hr`);
        }
    }
}

function updatePrecipitation(json){
    for(let key in json){
        if(key === 'precipitation'){
            updateElement(precipitation,`${json[key]} mm`);
        }
    }
}

// Daily Forecast Logic

function updateDailyForecastInfo(json,dayOfWeek){
    console.error("UpdateDailyForecast() function called!");

    let parent = document.getElementById('daily-forecast-box-container');

    while(parent.firstChild){
        parent.removeChild(parent.firstChild);
    }
    
    const weatherCodes = json['weather_code'];
    const minTemps = json['temperature_2m_min'];
    const maxTemps = json['temperature_2m_max'];
    const daysOfWeek = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const daysArr = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

    console.log(weatherCodes);
    console.log(minTemps);
    console.log(maxTemps);

    const dayInWeek = daysOfWeek.indexOf(dayOfWeek);
    

    for(let i=0; i<7; i++){
        let outerDiv = document.createElement('div');
        outerDiv.setAttribute('class','daily-forecast-box');
        
        let dayTag = document.createElement('p');
        // dayTag.setAttribute('id',`day-${dayCounter++}`);
        dayTag.innerText = `${daysOfWeek[(i+dayInWeek)%7].substring(0,3)}`;
        
        let imgTag = document.createElement('img');
        imgTag.setAttribute('class','weather-logo');
        imgTag.setAttribute('src','');
        
        let minMaxTag = document.createElement('div');
        minMaxTag.setAttribute('class','max-min-temp');
        
        let minTag = document.createElement('p');
        minTag.setAttribute('class','min-temp');
        minTag.innerText = `${minTemps[i]}°C`;
        
        let maxTag = document.createElement('p');
        maxTag.setAttribute('class','max-temp');
        maxTag.innerText = `${maxTemps[i]}°C`;
        
        minMaxTag.appendChild(minTag);
        minMaxTag.appendChild(maxTag);
        
        
        outerDiv.appendChild(dayTag);
        outerDiv.appendChild(imgTag);
        outerDiv.appendChild(minMaxTag);
        
        parent.appendChild(outerDiv);
    }
}

function updateDailyForecastDefault(){
    console.error("UpdateDailyForecastDefault() function called!");
    
    let parent = document.getElementById('daily-forecast-box-container');
    for(let i=0; i<7; i++){
        let outerDiv = document.createElement('div');
        outerDiv.setAttribute('class','daily-forecast-box');
        
        let dayTag = document.createElement('p');
        dayTag.innerText = `---`;
        
        let imgTag = document.createElement('img');
        imgTag.setAttribute('class','weather-logo');
        imgTag.setAttribute('src',``);
        
        let minMaxTag = document.createElement('div');
        minMaxTag.setAttribute('class','max-min-temp');
        
        let minTag = document.createElement('p');
        minTag.setAttribute('class','min-temp');
        minTag.innerText = `--`;
        
        let maxTag = document.createElement('p');
        maxTag.setAttribute('class','max-temp');
        maxTag.innerText = `--`;
        
        minMaxTag.appendChild(minTag);
        minMaxTag.appendChild(maxTag);
        
        
        outerDiv.appendChild(dayTag);
        outerDiv.appendChild(imgTag);
        outerDiv.appendChild(minMaxTag);
        
        parent.appendChild(outerDiv);
    }
}



// Hourly Forecast Logic

function updateHourlyForecastInfo(){
    const hourlyParent = document.getElementById('hourly-forecast-box-container');

    for(let i=0; i<24; i++){
        const outerDiv = document.createElement('div');
        outerDiv.setAttribute('id',``)
        outerDiv.setAttribute('class','hourly-forecast-box');

        const timeInfoDiv = document.createElement('div');
        timeInfoDiv.setAttribute('class','time-info');

        const imgTag = document.createElement('img');
        imgTag.classList.add('hr-fc-pic');
        imgTag.setAttribute('src','');

        const hourTag = document.createElement('p');
        hourTag.setAttribute('class','hour');
        hourTag.innerText = `--`;

        timeInfoDiv.appendChild(imgTag);
        timeInfoDiv.appendChild(hourTag);

        const hourTemp = document.createElement('p');
        hourTemp.setAttribute('class','hourly-temp');
        hourTemp.innerText = `---`;

        outerDiv.appendChild(timeInfoDiv);
        outerDiv.appendChild(hourTemp);

        hourlyParent.appendChild(outerDiv);
    }
}

function updateHourlyForecastDefault(){
    const hourlyParent = document.getElementById('hourly-forecast-box-container');

    for(let i=0; i<24; i++){
        const outerDiv = document.createElement('div');
        outerDiv.setAttribute('id',``)
        outerDiv.setAttribute('class','hourly-forecast-box');

        const timeInfoDiv = document.createElement('div');
        timeInfoDiv.setAttribute('class','time-info');

        const imgTag = document.createElement('img');
        imgTag.classList.add('hr-fc-pic');
        imgTag.setAttribute('src','');

        const hourTag = document.createElement('p');
        hourTag.setAttribute('class','hour');
        hourTag.innerText = `--`;

        timeInfoDiv.appendChild(imgTag);
        timeInfoDiv.appendChild(hourTag);

        const hourTemp = document.createElement('p');
        hourTemp.setAttribute('class','hourly-temp');
        hourTemp.innerText = `---`;

        outerDiv.appendChild(timeInfoDiv);
        outerDiv.appendChild(hourTemp);

        hourlyParent.appendChild(outerDiv);
    }
}



/*
<div id="hour-0" class="hourly-forecast-box">
    <div class="time-info">
        <img class="hr-fc-pic" src="./assets/images/icon-overcast.webp" alt="" />
        <p class="hour">3 PM</p>
    </div>
    <p class="hourly-temp">20*</p>
</div>
*/
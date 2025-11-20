

// const searchButton = document.getElementById('city-search-btn');

searchBtn.addEventListener('click',()=>{
    const searchText = document.getElementById('city').value;
    const pattern = '/^[A-Za-z ]+,\s[A-Za-z ]+$/u';
    // if(!pattern.match(searchText)){
    //     displayError(`Expected format : 'city_name, country_name'`);
    // }else{
    //     getAndUpdateWeatherData();
    // }
    getAndUpdateWeatherData();
});

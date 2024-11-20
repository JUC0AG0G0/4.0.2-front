import React, { useEffect, useState } from 'react';

const CarSelect = () => {
    const [cars, setCars] = useState([]);

    const fetchCars = async () => {
        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/car`);
            if (!response.ok) {
                throw new Error('Erreur lors de la récupération des données');
            }
            const data = await response.json();
            setCars(data);
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    useEffect(() => {
        fetchCars();
    }, []);

    const setCarCookie = (fullName) => {
        document.cookie = `carSelected=${fullName}; path=/;`;
        window.location.href = './object';
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 px-24 pt-8 pb-52">
            {cars.map((car) => (
                <button
                    key={car.id}
                    onClick={() => setCarCookie(car.full_name)}
                    className="relative group"
                >
                    <div className="relative w-full max-w-3xl mx-auto rounded-lg shadow-lg overflow-hidden transform transition-transform duration-500 hover:scale-105 bg-gray-700">
                        <div className="aspect-w-16 aspect-h-9">
                            <img
                                src={`/model/Preview/${car.full_name}.jpg`}
                                alt={`Image of ${car.name}`}
                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                            />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black opacity-80 group-hover:opacity-100 flex items-end justify-center transition-opacity duration-500">
                            <h2 className="text-white text-2xl font-semibold mb-6">
                                {car.name}
                            </h2>
                        </div>
                    </div>
                </button>
            ))}
        </div>
    );
};

export default CarSelect;
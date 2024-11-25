import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Loading from './loading/Loading';

const CarSelect = () => {
    const [loading, setLoading] = useState(true);
    const [cars, setCars] = useState([]);
    const navigate = useNavigate();

    const fetchCars = async () => {
        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/car`);
            if (!response.ok) {
                throw new Error('Erreur lors de la récupération des données');
            }
            const data = await response.json();
            setCars(data);
            setLoading(false);
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    useEffect(() => {
        fetchCars();
    }, []);

    const handleCarClick = (id, name, full_name) => {
        document.cookie = `car=${id},${name},${full_name}; path=/;`;
        navigate(`/texture/${id}`);
    };

    return (
        <div>
            {loading ? (
                <Loading />
            ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 px-24 pt-8 pb-52">
            {cars.map((car) => (
                <figure
                    key={car.id}
                    className="group relative overflow-hidden rounded-xl transform-gpu transition-transform duration-500"
                    onClick={() => handleCarClick(car.id, car.name, car.full_name)}
                    style={{
                        aspectRatio: '16 / 9',
                        perspective: '1000px',
                    }}
                >
                    <div
                        className="absolute inset-0 w-full h-full"
                        style={{
                            overflow: 'hidden',
                            transformOrigin: 'center',
                            transformStyle: 'preserve-3d',
                        }}
                    >
                        <img
                            src={`/model/Preview/${car.full_name}.webp`}
                            alt={`Image of ${car.name}`}
                            className="absolute w-full h-full object-cover brightness-75 transition-all duration-500 group-hover:scale-105 group-hover:brightness-100" 
                        />
                    </div>

                    <figcaption
                        className="absolute bottom-0 left-0 right-0 p-4 text-white text-lg bg-gradient-to-t from-black/70 to-transparent transform translate-y-full group-hover:translate-y-0 transition-transform duration-500"
                    >
                        {car.name}
                    </figcaption>

                    <div
                        className="absolute top-[-40%] left-[-40%] w-[200%] h-[200%] rounded-full bg-gradient-to-tr from-transparent to-white opacity-10 group-hover:opacity-30 group-hover:top-[-10%] group-hover:left-[-10%] transform transition-all duration-500"
                        style={{
                            zIndex: -1,
                        }}
                    ></div>

                    <div
                        className="absolute inset-0 rounded-xl shadow-lg transition-shadow duration-500 group-hover:shadow-2xl"
                        style={{
                            boxShadow: '0 5px 10px rgba(0, 0, 0, 0.5)',
                        }}
                    ></div>

                    <div
                        className="absolute inset-0 transform transition-all duration-500 group-hover:scale-110 group-hover:z-20 group-hover:translate-y-[-15px]"
                        style={{
                            zIndex: 10,
                        }}
                    ></div>
                </figure>
            ))}
        </div>

        )}
        </div>
    );
};

export default CarSelect;

import { useState, useEffect } from "react";
import { getCountdown } from "../lib/countdown.js";

export const Countdown = () => {
    const [countdown, setCountdown] = useState(getCountdown());

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown(getCountdown());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    return (
        <div id="countdown-container" style={{ textAlign: 'center'}}>
            {countdown.isChristmas ? (
                    <div id="countdown">¡Feliz Navidad! 🎉</div>
            ) : (
                <>
                    <div className="phrase phrase-top">Quedan solo</div>
                    <div id="countdown">
                        <div className="countdown-item">
                            <span className="highlight">{countdown.days}</span>
                            <span className="label">
                                {countdown.days === 1 ? ' día' : ' días'}
                            </span>
                        </div>
                        <div className="countdown-item">
                            <span className="highlight">{countdown.hours}</span>
                            <span className="label">
                                {countdown.hours === 1 ? ' hora' : ' horas'}
                            </span>
                        </div>
                        <div className="countdown-item">
                            <span className="highlight">{countdown.minutes}</span>
                            <span className="label">
                                {countdown.minutes === 1 ? ' minuto' : ' minutos'}
                            </span>
                        </div>
                        <div className="countdown-item">
                            <span className="highlight">{countdown.seconds}</span>
                            <span className="label">
                                {countdown.seconds === 1 ? ' segundo' : ' segundos'}
                            </span>    
                        </div>
                    </div>
                    <div className="phrase phrase-bottom">para Navidad</div>
                </>
            )}
        </div>
    )
}
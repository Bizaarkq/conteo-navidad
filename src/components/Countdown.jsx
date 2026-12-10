import { useState, useEffect } from "react";
import { getCountdown } from "../lib/countdown.js";
import { getPunchline } from "../lib/share.js";

const pad = (value) => String(value).padStart(2, "0");
const unit = (value, singular, plural) => (value === 1 ? singular : plural);

export const Countdown = () => {
    const [countdown, setCountdown] = useState(getCountdown());

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown(getCountdown());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    if (countdown.isChristmas) {
        return (
            <div id="countdown-container">
                <div className="phrase phrase-top">¡Feliz</div>
                <div className="hero-number">Navidad!</div>
                <p className="punchline">{getPunchline(countdown)}</p>
            </div>
        );
    }

    // On Christmas Eve there are no days left, so hours take the spotlight.
    const showDays = countdown.days > 0;
    const hero = showDays
        ? { value: countdown.days, label: unit(countdown.days, "día", "días") }
        : { value: countdown.hours, label: unit(countdown.hours, "hora", "horas") };
    const clock = [
        ...(showDays ? [{ value: countdown.hours, label: "h", name: "horas" }] : []),
        { value: countdown.minutes, label: "m", name: "minutos" },
        { value: countdown.seconds, label: "s", name: "segundos" },
    ];

    return (
        <div id="countdown-container">
            <div className="phrase phrase-top">Quedan solo</div>
            <div className="hero-count">
                <span className="hero-number">{hero.value}</span>
                <span className="hero-label">{hero.label}</span>
            </div>
            <div className="clock" role="timer" aria-label={clock.map((item) => `${item.value} ${item.name}`).join(", ")}>
                {clock.map((item, index) => (
                    <span className="clock-unit" key={item.name} aria-hidden="true">
                        {index > 0 && <span className="clock-sep">:</span>}
                        <span className="clock-value">{pad(item.value)}</span>
                        <span className="clock-label">{item.label}</span>
                    </span>
                ))}
            </div>
            <div className="phrase phrase-bottom">para Navidad</div>
            <p className="punchline">{getPunchline(countdown)}</p>
        </div>
    );
};

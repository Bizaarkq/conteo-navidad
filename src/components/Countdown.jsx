import { useState, useEffect } from "react";
import { keepFitting } from "../lib/fit.js";
import { getCountdown } from "../lib/countdown.js";
import { holiday, holidayStart } from "../lib/current-holiday.js";
import { HOLIDAY_ARRIVED, REHEARSAL } from "../lib/events.js";

const REHEARSAL_COUNT_MS = 5000;
const REHEARSAL_PARTY_MS = 15000;

const pad = (value) => String(value).padStart(2, "0");
const unit = (value, singular, plural) => (value === 1 ? singular : plural);

export const Countdown = () => {
    const [now, setNow] = useState(() => new Date());
    const [rehearsal, setRehearsal] = useState(null);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        const rehearse = () => {
            const start = new Date();
            setNow(start);
            setRehearsal(new Date(start.getTime() + REHEARSAL_COUNT_MS));
        };
        window.addEventListener(REHEARSAL, rehearse);
        return () => {
            clearInterval(timer);
            window.removeEventListener(REHEARSAL, rehearse);
        };
    }, []);

    useEffect(() => keepFitting(document.getElementById("countdown-container")), []);

    const rehearsing = rehearsal && now - rehearsal < REHEARSAL_PARTY_MS;
    const countdown = getCountdown(now, rehearsing ? rehearsal : holidayStart);

    useEffect(() => {
        window.dispatchEvent(new CustomEvent(HOLIDAY_ARRIVED, { detail: { arrived: countdown.arrived } }));
    }, [countdown.arrived]);

    if (countdown.arrived) {
        const [small, big] = holiday.cheer(holidayStart.getFullYear());
        return (
            <div id="countdown-container">
                <div className="phrase phrase-top">{small}</div>
                <div className="hero-number">{big}</div>
            </div>
        );
    }

    if (rehearsing) {
        // Rounded up so it reads 5, 4, 3, 2, 1.
        const seconds = Math.ceil((rehearsal - now) / 1000);
        return (
            <div id="countdown-container">
                <div className="phrase phrase-top">Quedan solo</div>
                <div className="hero-count">
                    <span className="hero-number">{seconds}</span>
                    <span className="hero-label">{unit(seconds, "segundo", "segundos")}</span>
                </div>
                <div className="phrase phrase-bottom">para {holiday.name}</div>
            </div>
        );
    }

    // On the last day there are no days left, so hours take the spotlight.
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
            <div className="phrase phrase-bottom">para {holiday.name}</div>
        </div>
    );
};

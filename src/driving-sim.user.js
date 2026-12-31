// ==UserScript==
// @name         GeoFS Driving Simulator
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  Driving Simulator for GeoFS
// @author       Arjun Gogoi
// @match        https://geo-fs.com/geofs.php*
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// ==/UserScript==

window.changeCar = function() {


let geofstime = 15 + 35/60;

let carTransmission = [2.66, 1.82, 1.3, 1, 0.77, 0.5];

    weather.setDateAndTime = function(t) {
        var a = (t = t || geofs.camera.lla || [0, 0, 0])[1] * LONGITUDE_TO_HOURS;
        if (geofs.preferences.weather.manual) {
            weather.localTime = "number" == typeof geofs.preferences.weather.localTime ? geofs.preferences.weather.localTime : 12,
                weather.localSeason = geofs.preferences.weather.season,
                weather.zuluTime = boundHours24(weather.localTime);
            var n = 3600 * weather.zuluTime;
            geofs.api.setTimeAndDate(n, Math.floor(3.65 * weather.localSeason))
        } else {
            var r = new Date;
            geofs.api.setClock(r),
                weather.zuluTime = r.getUTCHours(),
                weather.localTime = boundHours24(weather.zuluTime + a);
            var o = (Date.UTC(r.getFullYear(), r.getMonth(), r.getDate()) - Date.UTC(r.getFullYear(), 0, 0)) / 24 / 60 / 60 / 1e3;
            weather.localSeason = (o - 60) * .27
        }
        weather.timeRatio = Math.abs(weather.localTime / 12 - 1),
            weather.timeRatio = Number.parseFloat(weather.timeRatio.toFixed(2)),
            weather.seasonRatio = Math.sin(2.7 * weather.localSeason * DEGREES_TO_RAD),
            geofs.isSnowy = !1,
            weather.localSeason >= 0 && (geofs.season = "spring"),
            weather.localSeason > 25 && (geofs.season = "summer"),
            weather.localSeason > 50 && (geofs.season = "autumn"),
            (weather.localSeason < 0 || weather.localSeason > 75) && (geofs.season = "winter",
                                                                      weather.isSnowable && (geofs.isSnowy = !0)),
            geofs.animation.values.season != geofs.season && $("body").trigger("seasonChange"),
            geofs.animation.values.night = geofs.isNight,
            geofs.animation.values.season = geofs.season,
            geofs.animation.values.minutes = 60 * (weather.localTime % 1).toFixed(2),
            geofs.animation.values.hours = weather.localTime,
            window.fireBasicEvent("geofsTimeChange")
    }
    let timeid = setInterval(function(){
        geofs.preferences.weather.localTime = geofstime;
        weather.setDateAndTime();
        geofstime += 1/3600;
    }, 1000);

    let redline = 5700;
    let thrust = 15000;
    geofs.animation.values.throttleMode = "off";
    geofs.animation.values.throttleVolume = 0.0;
    if(geofs.aircraft.instance.setup.instruments["airspeed"] == undefined) {
        geofs.aircraft.instance.setup.instruments["airspeed"] = {"animations": [{"value": "view", "type": "show", "notEq": "xxx"}]};
        instruments.init(geofs.aircraft.instance.setup.instruments);
    }

    geofs.animation.values.inverseWheelRotation = -geofs.animation.values.leftGearRotation;
    // bus

    let turnSignalSound = new Audio("https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/turn-signal-1.wav");

    let horn = new Audio("https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/car-horn-1.wav");
    geofs.aircraft.instance.addParts([{
        "name":"vehicle",
        "model": "https://raw.githubusercontent.com/arjg04/agrepo3/main/vehicles/mustang-gt-2010-red.glb",
        "position": [0,0,0],
        "rotation":[0,0,0],
        "animations": [{"value": "view", "type": "show", "notEq": "xxx"}]
    }]);


    geofs.aircraft.instance.parts.root.animations = [{type: "hide", value: "view", notEq: "cockpitless"}];


    geofs.camera.definitions.cockpit.position[2] = 1.7;
    geofs.camera.definitions.cockpit.position[1] = 2.7;
    geofs.aircraft.instance.engines[0].thrust = thrust; //100000 for xterra
    //geofs.aircraft.instance.engines[0].thrust = 30000;
    geofs.aircraft.instance.rigidBody.mass = 2045;


    geofs.aircraft.instance.rigidBody.gravityForce = [0, 0, -20000];

    geofs.aircraft.instance.addParts([{
        "name": "brakelightL",
        "light": "red",
        "animations": [
            {"type": "show", "value": "brakes"}
        ],
        "position": [-0.82, -2.9, 1.04]
    }]);
    geofs.aircraft.instance.addParts([{
        "name": "brakelightR",
        "light": "red",
        "animations": [
            {"type": "show", "value": "brakes"}
        ],
        "position": [0.82, -2.9, 1.04]
    }]);
    controls.setters.setBrakes.set = function() {
        geofs.aircraft.instance.brakesOn = !0;
        controls.brakes = 2.5;
    };

    controls.setters.toggleParkingBrake.set = function() {
        geofs.aircraft.instance.brakesOn ? (geofs.aircraft.instance.brakesOn = !1,
                                            controls.brakes = 0) : (geofs.aircraft.instance.brakesOn = !0,
                                                                    controls.brakes = 4)
    }

    let accding = new Audio("https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/car-acc-ding.wav")


    geofs.animation.values.carRPM0 = 825;
    geofs.animation.values.carRPM = 825;
    geofs.animation.values.speedometerAngle = (((geofs.animation.values.groundSpeedKnt*1.852)/1.609344)/160)*180 - 90;
    geofs.animation.values.tachometerAngle = (geofs.animation.values.carRPM/7000)*180 - 90;
    geofs.animation.values.gearChanging = "noChange";

    geofs.animation.values.carGear = 1;

    geofs.aircraft.instance.definition.sounds[0] = {};
    geofs.aircraft.instance.definition.sounds[0].id = 'engine';
    geofs.aircraft.instance.definition.sounds[0].file = "https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/v8-1-4.wav";
    geofs.aircraft.instance.definition.sounds[0].effects = { "pitch": { "value": "carRPM", "ramp": [0, 6336, 10000, 10000], "ratio": 8.0, "offset": 0.0 }, "volume": {"value": "rpm", "ramp": [0, 2000, 20000, 20000], "ratio": 1.0, "offset": 0.0 } };

    geofs.aircraft.instance.definition.sounds[1] = {};
    geofs.aircraft.instance.definition.sounds[1].id = 'rolling';
    geofs.aircraft.instance.definition.sounds[1].file = "https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/rollingnoise.wav";
    geofs.aircraft.instance.definition.sounds[1].effects = { "volume": { "value": "rollingSpeed", "ramp": [0, 60, 120, 300], "ratio": 0.7, "offset": 0.0 } };

    geofs.aircraft.instance.definition.sounds[2] = {};
    geofs.aircraft.instance.definition.sounds[2].id = 'touch';
    geofs.aircraft.instance.definition.sounds[2].file = "sounds/tyres/touch2.mp3";
    geofs.aircraft.instance.definition.sounds[2].effects = { "start": { "value": "maxAngularVRatio", "gt": 300 } };

    geofs.aircraft.instance.definition.sounds[3] = {};
    geofs.aircraft.instance.definition.sounds[3].id = 'startup';
    geofs.aircraft.instance.definition.sounds[3].file = "https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/car-start-2.wav";

    geofs.aircraft.instance.definition.sounds[4] = {};
    geofs.aircraft.instance.definition.sounds[4].id = 'shutdown';
    geofs.aircraft.instance.definition.sounds[4].file = "sounds/electric/propunfold.mp3";

    geofs.aircraft.instance.definition.sounds[5] = {};
    geofs.aircraft.instance.definition.sounds[5].id = 'nogas';
    geofs.aircraft.instance.definition.sounds[5].file = "https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/v8-1-4-gasoff-2.wav";
    geofs.aircraft.instance.definition.sounds[5].effects = { "pitch": { "value": "carRPM", "ramp": [0, 6336, 10000, 10000], "ratio": 8.0, "offset": 0.0 }, "volume": { "value": "rpm", "ramp": [0, 1000, 20000, 20000], "ratio": 1.0, "offset": 0.0 } };

    geofs.aircraft.instance.definition.sounds[6] = {};
    geofs.aircraft.instance.definition.sounds[6].id = 'baseengine';
    geofs.aircraft.instance.definition.sounds[6].file = "https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/base-sine-idle.wav";
    geofs.aircraft.instance.definition.sounds[6].effects = { "pitch": { "value": "carRPM", "ramp": [0, 6336, 10000, 10000], "ratio": 8.0, "offset": 0.0 }, "volume": {"value": "rpm", "ramp": [0, 1000, 20000, 20000], "ratio": 0.4, "offset": 0.0 } };

    geofs.aircraft.instance.definition.sounds[7] = {};
    geofs.aircraft.instance.definition.sounds[7].id = 'baseengine';
    geofs.aircraft.instance.definition.sounds[7].file = "https://raw.githubusercontent.com/arjg04/agrepo3/main/audio/car-ac.wav";
    geofs.aircraft.instance.definition.sounds[7].effects = { "volume": {"value": "optionalAnimatedPartPosition", "ramp": [0, 1, 2, 2], "ratio": 1, "offset": 0.0 } };

    geofs.aircraft.instance.definition.reverse = false;

    window.addEventListener("keydown", function(event) {
        if(event.key == 'i') {
            accding.play();
        }
        if(event.key == 'b') {
            horn.play();
        }
    });
    window.addEventListener("keyup", function(event) {
        horn.pause();
        horn.load();
    })

    let rpmid = setInterval(function() {

        if(geofs.animation.values.carRPM >= redline) {
            geofs.aircraft.instance.engines[0].thrust = 0;
        } else {
            geofs.aircraft.instance.engines[0].thrust = thrust;
        }

        if(geofs.animation.values.throttleMode == "off" && geofs.animation.values.throttleVolume >= 0.1) {
            geofs.animation.values.throttleVolume -= 0.1;
        }

        if(geofs.animation.values.throttleMode == "on" && geofs.animation.values.throttleVolume <= 0.9) {
            geofs.animation.values.throttleVolume += 0.1;
        }
        if(geofs.camera.currentModeName == "fixed") {
            geofs.camera.cam.frustum.near = 0.1;
        }
        geofs.camera.definitions.cockpit.position = [-0.3, -0.53, 1.257];
        geofs.animation.values.carRPM0 = ((geofs.animation.values.groundSpeedKnt/170)*6336*(carTransmission[geofs.animation.values.carGear-1]) < 750) ? 750 : (geofs.animation.values.groundSpeedKnt/170)*6336*(carTransmission[geofs.animation.values.carGear-1]);

        if(geofs.animation.values.gearChanging == "upshift" && geofs.animation.values.carRPM > geofs.animation.values.carRPM0) {
            geofs.animation.values.carRPM -= 250;
        } else if(geofs.animation.values.gearChanging == "downshift" && geofs.animation.values.carRPM < geofs.animation.values.carRPM0) {
            geofs.animation.values.carRPM += 250;
        } else {
            if(geofs.animation.values.carRPM0 < 750) {
                geofs.animation.values.carRPM = 750;
            } else {
                geofs.animation.values.carRPM = geofs.animation.values.carRPM0;
            }
        }

        geofs.animation.values.inverseWheelRotation = -geofs.animation.values.leftGearRotation;
        geofs.animation.values.speedometerAngle = (((geofs.animation.values.groundSpeedKnt*1.852)/1.609344)/160)*180 - 90;
        geofs.animation.values.tachometerAngle = (geofs.animation.values.carRPM/7000)*180 - 90;
    }, 16);
    geofs.aircraft.instance.definition.contactProperties.wheel.rollingFriction = 0.00001;
    window.addEventListener("keydown", function(event){
        if(event.key == 'w' && geofs.animation.values.carGear < carTransmission.length) {
            geofs.animation.values.carGear += 1;
            geofs.animation.values.gearChanging = "upshift";
            setTimeout(function(){geofs.animation.values.gearChanging = "noChange"}, 400);
        }
        if(event.key == 'd' && geofs.animation.values.carGear > 1) {
            geofs.animation.values.carGear -= 1;
            geofs.animation.values.gearChanging = "downshift";
            setTimeout(function(){geofs.animation.values.gearChanging = "noChange"}, 400);
        }

        if(event.key == 'q') {
            geofs.animation.values.throttleMode = "on";
        }
        if(event.key == 'z') {
            geofs.animation.values.throttleMode = "off";
        }
    })
    audio.init(geofs.aircraft.instance.definition.sounds);

    geofs.aircraft.instance.addParts([{
        "name":"steeringwheel",
        "model": "",
        "node": "interiorLOD_A_INT_STEERING_WHEEL_mm_sw_Mesh_037_VehicleInterior",
        "parent": "vehicle",
        "position": [0,0,0],
        "rotation":[0,0,-25],
        "animations": [{"type": "rotate", "value": "yaw", "axis": "X", "ratio": 540}]
    }]);

    geofs.aircraft.instance.addParts([{
        "name":"wheel1",
        "model": "",
        "node": "LOD_A_WHEEL_mm_wheel_Mesh_277_VehicleExterior_mm_wheel_008_SH50",
        "parent": "vehicle",
        "position": [0,0,0],
        "animations": [{"type": "rotate", "value": "leftGearRotation", "axis": "Z", "ratio": 1}]
    }]);

    geofs.aircraft.instance.addParts([{
        "name":"wheel2",
        "model": "",
        "node": "LOD_A_WHEEL_mm_wheel_Mesh_277_VehicleExterior_mm_wheel_010_SH50",
        "parent": "vehicle",
        "position": [0,0,0],
        "animations": [{"type": "rotate", "value": "leftGearRotation", "axis": "Z", "ratio": 1}]
    }]);

    geofs.aircraft.instance.addParts([{
        "name":"wheel3",
        "model": "",
        "node": "SH500LOD_A_WHEEL_mm_wheel_Mesh_277_VehicleExterior_mm_wheel",
        "parent": "vehicle",
        "position": [0,0,0],
        "animations": [{"type": "rotate", "value": "inverseWheelRotation", "axis": "Z", "ratio": 1}]
    }]);

    geofs.aircraft.instance.addParts([{
        "name":"wheel4",
        "model": "",
        "node": "LOD_A_WHEEL_mm_wheel_Mesh_277_VehicleExterior_mm_wheel_009_SH50",
        "parent": "vehicle",
        "position": [0,0,0],
        "animations": [{"type": "rotate", "value": "inverseWheelRotation", "axis": "Z", "ratio": 1}]
    }]);

    geofs.aircraft.instance.addParts([{
        "name":"speedometer",
        "model": "",
        "node": "interiorLOD_A_INT_NEEDLE_SPEED_mm_int_Mesh_036_VehicleInter",
        "parent": "vehicle",
        "position": [0,0,0],
        "rotation": [0, 0, -14.53],
        "animations": [{"type": "rotate", "value": "speedometerAngle", "axis": "X", "ratio": 1}]
    }]);

    geofs.aircraft.instance.addParts([{
        "name":"tachometer",
        "model": "",
        "node": "interiorLOD_A_INT_NEEDLE_RPM_mm_int_Mesh_034_VehicleInterio",
        "parent": "vehicle",
        "position": [0,0,0],
        "rotation": [0, 0, -14.53],
        "animations": [{"type": "rotate", "value": "tachometerAngle", "axis": "X", "ratio": 1}]
    }]);

    geofs.aircraft.instance.collisionPoints[7][0] = 4;
    geofs.aircraft.instance.collisionPoints[8][0] = -4;
    geofs.aircraft.instance.collisionPoints[9][0] = 4;
    geofs.aircraft.instance.collisionPoints[10][0] = -4;


    geofs.aircraft.instance.definition.contactProperties.wheel.frictionCoef = 60;
    geofs.aircraft.instance.definition.contactProperties.wheel.dynamicFriction = 1;

};

(function() {
    'use strict';

    window.executeOnEventDone("geofsStarted", function() {
        for(let i = 0; i < document.querySelectorAll("li[data-aircraft]").length; i ++) {
            document.querySelectorAll("li[data-aircraft]")[i].addEventListener("click", function() {
                setTimeout(function() {
                    window.changeCar();
                }, 2000)
            });
        }
    });
})();

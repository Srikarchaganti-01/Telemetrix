import pandas as pd
import numpy as np
from fastapi import APIRouter, Request, HTTPException
from fastapi.encoders import jsonable_encoder
from services.race_analysis import build_race_explorer
from services.lap_analysis import (get_race_drivers,build_lap_analysis)
from services.pitstop_analysis import (get_pitstop_drivers,build_pitstop_analysis)
from services.driver_championship import get_championship_standings
from services.constructor_championship import get_constructor_standings
from services.driver_performance import (get_available_drivers,build_driver_performance)

router = APIRouter()
@router.get("/health")
def health_check():
    return {
        "status": "running",
        "message": "Race Trace API is operational"
    }

# Serializer convert to json

def serialize(data):
    if isinstance(data, pd.DataFrame):data = data.astype(object).where(pd.notna(data), None).to_dict(orient="records")
    if isinstance(data, dict):return {key: serialize(value) for key, value in data.items()}
    if isinstance(data, (list, tuple)):return [serialize(value) for value in data]
    if isinstance(data, np.ndarray):return serialize(data.tolist())
    if isinstance(data, np.generic):return data.item()
    if pd.isna(data):return None
    return jsonable_encoder(data)

# Race Explorer

def get_race_analysis(request: Request, race_id: int):
    data = request.app.state.data
    race = data["races"][data["races"]["raceId"] == race_id]
    if race.empty:
        raise HTTPException(
            status_code=404,
            detail="Race not found"
        )
    race_name = race.iloc[0]["name"]
    return build_race_explorer(data, race_name)

@router.get("/races")
def get_races(request: Request):

    data = request.app.state.data
    races = data["races"].merge(
        data["circuits"][["circuitId", "name", "location", "country"]],
        on="circuitId",
        how="left",
        suffixes=("", "_circuit")
    )
    races = races.sort_values("round")
    return races[
        ["raceId","round","name","date","time","name_circuit","location","country"]
    ].rename(
        columns={"name_circuit": "circuit"}
    ).to_dict(orient="records")


@router.get("/races/{race_id}/overview")
def race_overview(request: Request, race_id: int):
    analysis = get_race_analysis(request, race_id)
    return serialize(analysis["overview"])


@router.get("/races/{race_id}/results")
def race_results(request: Request, race_id: int):
    analysis = get_race_analysis(request, race_id)
    return serialize(analysis["results"])


@router.get("/races/{race_id}/qualifying")
def race_qualifying(request: Request, race_id: int):
    analysis = get_race_analysis(request, race_id)
    return serialize(analysis["qualifying"])


@router.get("/races/{race_id}/grid-comparison")
def race_grid_comparison(request: Request, race_id: int):
    analysis = get_race_analysis(request, race_id)
    return serialize(analysis["grid_vs_finish"])


@router.get("/races/{race_id}/highlights")
def race_highlights(request: Request, race_id: int):
    analysis = get_race_analysis(request, race_id)
    return serialize(analysis["highlights"])

# LAp-By-Lap Analysis


@router.get("/races/{race_id}/laps")
def get_lap_drivers(request: Request, race_id: int):
    data = request.app.state.data
    race = data["races"][data["races"]["raceId"] == race_id]
    if race.empty:
        raise HTTPException(
            status_code=404,
            detail="Race not found"
        )
    drivers = get_race_drivers(data, race_id)
    return serialize(drivers[["driverId", "driver", "code", "constructor"]])

@router.get("/races/{race_id}/laps/{driver_id}")
def get_driver_lap_analysis(request: Request,race_id: int,driver_id: int):
    data = request.app.state.data
    try:
        analysis = build_lap_analysis(
            data,
            race_id,
            driver_id
        )
        return serialize(analysis)
    except (ValueError, IndexError):
        raise HTTPException(
            status_code=404,
            detail="Race, driver or lap records not found"
        )


@router.get("/races/{race_id}/pitstops")
def get_pitstop_drivers_list(request: Request,race_id: int):
    data = request.app.state.data
    race = data["races"][data["races"]["raceId"] == race_id]
    if race.empty:
        raise HTTPException(
            status_code=404,
            detail="Race not found"
        )
    drivers = get_pitstop_drivers(data, race_id)
    return serialize(drivers[["driverId", "driver", "code", "constructor"]])


@router.get("/races/{race_id}/pitstops/{driver_id}")
def get_driver_pitstop_analysis(request: Request,race_id: int,driver_id: int):
    data = request.app.state.data
    try:
        analysis = build_pitstop_analysis(data,race_id,driver_id)
        return serialize(analysis)
    except (ValueError, IndexError):
        raise HTTPException(
            status_code=404,
            detail="Race or driver not found"
        )
# Championship data

@router.get("/championship/drivers")
def driver_standings(request: Request):
    data = request.app.state.data
    standings = get_championship_standings(data)
    return serialize(standings)

@router.get("/championship/constructors")
def constructor_standings(request: Request):
    data = request.app.state.data
    standings = get_constructor_standings(data)
    return serialize(standings)
# Driver Performance Center

@router.get("/drivers")
def get_drivers(request: Request):
    data = request.app.state.data
    drivers = get_available_drivers(data)
    return serialize(drivers)

@router.get("/drivers/{driver_id}/performance")
def get_driver_performance(request: Request, driver_id: int):
    data = request.app.state.data
    analysis = build_driver_performance(data, driver_id)
    return serialize(analysis)
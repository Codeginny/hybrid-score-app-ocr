"""
Dashboard del dataset Gym Members Exercise Tracking (Kaggle): qué explica las calorías
de una sesión y qué no. Hecho con Pandas y matplotlib con la marca de ATUK.

Uso: python datos/dashboard.py
Salida: docs/dashboard/*.png
"""
from pathlib import Path

import numpy as np
import pandas as pd

from tablero_base import recortes, tablero

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI.parent / "docs" / "dashboard" / "dashboard.png"
# Marca del cliente ATUK: negro, blanco y rojo (acá el rojo es la marca, no una alerta)
P = {"fondo": "#0B0B0C", "panel": "#16171B", "borde": "#2A2C34", "texto": "#F4F4F6", "suave": "#9A9CAA",
     "acento": "#EF1E22", "apagado": "#4A4C56", "claro": "#FFD9DA",
     "titulo": "Barlow Condensed", "peso_titulo": "heavy", "estilo_titulo": "italic", "cuerpo": "Inter",
     "fuente_etiqueta": "Inter-ExtraBold.ttf", "etiqueta": "#EF1E22", "tinta_etiqueta": "#FFFFFF"}
TIPOS = {"Cardio": "Cardio", "HIIT": "HIIT", "Strength": "Fuerza", "Yoga": "Yoga"}
NIVELES = {1: "Principiante", 2: "Intermedio", 3: "Experto"}


def main():
    d = pd.read_csv(AQUI / "gym_members_exercise_tracking.csv")
    d["horas"] = d["Session_Duration (hours)"]
    corr = d.horas.corr(d.Calories_Burned)
    bpm = d.groupby("Workout_Type").Avg_BPM.mean()
    nivel = d.groupby("Experience_Level").agg(frecuencia=("Workout_Frequency (days/week)", "mean"),
                                              duracion=("horas", "mean"), grasa=("Fat_Percentage", "mean"))

    def calorias(ax, p):
        colores = {1: p["apagado"], 2: p["suave"], 3: p["acento"]}
        for k, nombre in NIVELES.items():
            s = d[d.Experience_Level == k]
            ax.scatter(s.horas * 60, s.Calories_Burned, s=18, color=colores[k], alpha=0.75, label=nombre, edgecolors="none")
        m, b = np.polyfit(d.horas * 60, d.Calories_Burned, 1)
        x = np.array([25, 125])
        ax.plot(x, m * x + b, color=p["texto"], lw=1.5, ls="--")
        ax.set_xlabel("duración de la sesión (min)", color=p["suave"]); ax.set_xlim(25, 125)
        ax.legend(frameon=False, labelcolor=p["texto"], loc="upper left", markerscale=2)
        return [(45, m * 45 + b + 230, "La duración explica casi todo el gasto: cada 10 minutos suman unas 120 kcal"),
                (106, 1720, "Los expertos entrenan más largo, por eso ocupan la esquina de arriba")]

    def pulso(ax, p):
        orden = bpm.sort_values().index
        ax.barh(range(4), bpm[orden], color=p["acento"], height=0.55)
        for i, v in enumerate(bpm[orden]):
            ax.text(v + 1.5, i, f"{v:.0f}", va="center", fontsize=11, color=p["texto"])
        ax.set_yticks(range(4), [TIPOS[t] for t in orden]); ax.set_xlim(0, 175)
        ax.set_xticks([]); ax.grid(False)
        return [(160, 1.5, "El pulso promedio es el mismo en los cuatro tipos: no sirve para distinguir una sesión de otra")]

    def niveles(ax, p):
        x = np.arange(3)
        ax.bar(x - 0.2, nivel.frecuencia, width=0.38, color=p["acento"], label="días por semana")
        ax.bar(x + 0.2, nivel.duracion, width=0.38, color=p["apagado"], label="horas por sesión")
        for i in x:
            ax.text(i - 0.2, nivel.frecuencia.iloc[i] + 0.12, f"{nivel.frecuencia.iloc[i]:.1f}".replace(".", ","), ha="center", fontsize=11)
            ax.text(i + 0.2, nivel.duracion.iloc[i] + 0.12, f"{nivel.duracion.iloc[i]:.1f}".replace(".", ","), ha="center", fontsize=11)
        ax.set_xticks(x, list(NIVELES.values())); ax.set_ylim(0, 5.6)
        ax.legend(frameon=False, labelcolor=p["texto"], loc="upper left")
        return [(2 - 0.2, nivel.frecuencia.iloc[2] + 0.75, "Un experto entrena casi el doble de días que un principiante")]

    def grasa(ax, p):
        ax.bar(range(3), nivel.grasa, color=[p["apagado"], p["apagado"], p["acento"]], width=0.55)
        for i, v in enumerate(nivel.grasa):
            ax.text(i, v + 0.6, f"{v:.1f} %".replace(".", ","), ha="center", fontsize=11)
        ax.set_xticks(range(3), list(NIVELES.values())); ax.set_ylim(0, 35); ax.set_yticks([])
        return [(2, nivel.grasa.iloc[2] + 5, "Los expertos tienen la menor grasa corporal promedio")]

    meta = tablero(SALIDA, P, "HYBRID-SCORE · QUÉ MUEVE EL ESFUERZO",
                   "Gym Members Exercise Tracking (Kaggle) · 973 sesiones de gimnasio con pulso, duración, calorías y nivel",
                   [("973", "sesiones analizadas", P["acento"]),
                    (f"{corr:.2f}".replace(".", ","), "correlación entre duración y calorías", P["acento"]),
                    (f"{bpm.mean():.0f} ppm", "pulso promedio, igual en todo tipo de sesión", P["apagado"]),
                    (f"{nivel.frecuencia.iloc[2]:.1f} días".replace(".", ","), "por semana entrena un experto", P["acento"])],
                   [("Duración contra calorías", "Cada punto es una sesión · línea: tendencia", calorias),
                    ("Pulso promedio por tipo", "Pulsaciones por minuto", pulso),
                    ("Hábitos según experiencia", "Promedio por nivel", niveles),
                    ("Grasa corporal según experiencia", "% promedio", grasa)],
                   "Fuente: Gym Members Exercise Tracking (Kaggle) · Hecho con Python, Pandas y matplotlib")
    recortes(SALIDA, meta, ["recorte-calorias", "recorte-pulso", "recorte-niveles", "recorte-grasa"], P)
    print(SALIDA)


if __name__ == "__main__":
    main()


import librosa
import numpy as np


def classify_song_mood(features):

    tempo = features["tempo"]
    energy = features["energy"]
    zcr = features["zero_crossing_rate"]

    # Experimental rule-based classification

    if energy >= 0.22 and zcr >= 0.08:
        return "angry"

    elif tempo >= 120 and energy >= 0.18:
        return "happy"

    elif tempo < 100 and energy < 0.15:
        return "sad"

    else:
        return "neutral"


def analyze_audio(file_path):

    # Load audio file
    audio, sample_rate = librosa.load(
        file_path,
        sr=22050,
        mono=True
    )

    # Calculate duration
    duration = librosa.get_duration(
        y=audio,
        sr=sample_rate
    )

    # Calculate tempo
    tempo, beats = librosa.beat.beat_track(
        y=audio,
        sr=sample_rate
    )

    # Calculate energy
    rms = librosa.feature.rms(y=audio)
    energy = float(np.mean(rms))

    # Calculate spectral centroid
    spectral_centroid = librosa.feature.spectral_centroid(
        y=audio,
        sr=sample_rate
    )

    centroid = float(np.mean(spectral_centroid))

    # Calculate zero crossing rate
    zero_crossing = librosa.feature.zero_crossing_rate(y=audio)
    zcr = float(np.mean(zero_crossing))

    # Store audio features
    features = {
        "duration": round(float(duration), 2),
        "tempo": round(float(np.asarray(tempo).mean()), 2),
        "energy": round(energy, 4),
        "spectral_centroid": round(centroid, 2),
        "zero_crossing_rate": round(zcr, 4)
    }

    # Predict song mood
    mood = classify_song_mood(features)

    # Add predicted mood
    features["mood"] = mood

    return features

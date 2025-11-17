import tensorflow as tf
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), "pneumonia.h5")

def load_model():
    # Load the Keras model once
    model = tf.keras.models.load_model(MODEL_PATH)
    return model

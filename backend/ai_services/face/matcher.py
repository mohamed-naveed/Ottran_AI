import numpy as np

def calculate_similarity(emb1, emb2):
    """Calculates cosine similarity between two face embeddings."""
    return float(np.dot(emb1, emb2) / (np.linalg.norm(emb1) * np.linalg.norm(emb2) + 1e-10))

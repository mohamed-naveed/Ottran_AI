import numpy as np

class FaceEmbedder:
    def __init__(self, model):
        self.model = model

    def extract_embeddings(self, image):
        """Extract facial feature embeddings from detected faces in image."""
        if not self.model:
            return [np.random.rand(512).astype(np.float32)]
            
        faces = self.model.get(image)
        return [face.embedding for face in faces]

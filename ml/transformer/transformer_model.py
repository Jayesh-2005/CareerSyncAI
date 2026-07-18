import os
import warnings
from sentence_transformers import SentenceTransformer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_NAME = 'all-MiniLM-L6-v2'
MODEL_CACHE_DIR = os.path.join(BASE_DIR, '..', 'models')

# Disable symlink warnings on Windows
os.environ['HF_HUB_DISABLE_SYMLINKS_WARNING'] = '1'

class TransformerModel:
    """
    Wrapper for SentenceTransformer model to load and reuse the model locally.
    """
    
    def __init__(self):
        self.model = None
        self._load_model()
    
    def _load_model(self):
        """
        Load the Hugging Face model and cache it locally for reuse.
        """
        if self.model is None:
            print(f"Loading model: {MODEL_NAME}")
            print(f"Cache directory: {MODEL_CACHE_DIR}")
            
            # Create cache directory if it doesn't exist
            os.makedirs(MODEL_CACHE_DIR, exist_ok=True)
            
            # Load model with local cache
            self.model = SentenceTransformer(
                MODEL_NAME,
                cache_folder=MODEL_CACHE_DIR
            )
            
            print(f"Model loaded successfully!")
            print(f"Embedding dimension: {self.model.get_sentence_embedding_dimension()}")
    
    def encode(self, texts):
        """
        Generate embeddings for input texts.
        
        Args:
            texts: Single string or list of strings to encode
        
        Returns:
            Embeddings as numpy array
        """
        if isinstance(texts, str):
            texts = [texts]
        
        return self.model.encode(texts, convert_to_numpy=True)
    
    def get_embedding_dimension(self):
        """
        Get the dimension of the embedding vectors.
        
        Returns:
            Integer representing embedding dimension
        """
        return self.model.get_sentence_embedding_dimension()

# Singleton instance for reuse
_model_instance = None

def get_model():
    """
    Get the singleton instance of the TransformerModel.
    
    Returns:
        TransformerModel instance
    """
    global _model_instance
    if _model_instance is None:
        _model_instance = TransformerModel()
    return _model_instance

if __name__ == '__main__':
    # Test model loading
    model = get_model()
    
    # Test encoding
    test_texts = [
        "I love programming and artificial intelligence",
        "Machine learning is fascinating"
    ]
    
    embeddings = model.encode(test_texts)
    print(f"\nTest embeddings shape: {embeddings.shape}")
    print(f"Embedding dimension: {model.get_embedding_dimension()}")

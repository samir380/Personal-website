from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

class MultiPartJSONParser(MultiPartParser):
    \"\"\"Parser that handles both files and JSON data in multipart forms.\"\"\"
    pass

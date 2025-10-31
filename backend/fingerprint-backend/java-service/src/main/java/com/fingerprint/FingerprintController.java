package com.fingerprint;

import com.machinezoo.sourceafis.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
public class FingerprintController {
    @PostMapping("/match")
    public double match(@RequestParam("probe") MultipartFile probe, @RequestParam("candidate") MultipartFile candidate) throws Exception {
        FingerprintImageOptions options = new FingerprintImageOptions().dpi(500);
        FingerprintTemplate probeTemplate = new FingerprintTemplate(new FingerprintImage(probe.getBytes(), options));
        FingerprintTemplate candidateTemplate = new FingerprintTemplate(new FingerprintImage(candidate.getBytes(), options));
        FingerprintMatcher matcher = new FingerprintMatcher(candidateTemplate);
        double score = matcher.match(probeTemplate);
        return Math.min(score / 1000 * 100, 100); // Normalize to percentage
    }
}